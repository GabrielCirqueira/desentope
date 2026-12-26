// O lodo no desenho: a máscara fina que o chão e a água leem.
import { Vector3, type WebGLRenderer } from 'three';
import { LODO } from '#configuracao/lodo/lodo';
import { CAMADAS_DO_LODO as CAMADAS } from '#configuracao/lodo/sensacao-de-limpar';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import { criarEnvio, criarMascaraLimpa } from '#desenho/lodo/lama/enviar-mascara';
import { criarMascara } from '#desenho/lodo/lama/mascara-da-lama';
import { criarImagemDaGrade, criarUmidade } from '#desenho/lodo/rastro-molhado';
import { esfregarLargura } from '#regras/lodo/escovao/cabeca-do-escovao';
import type { Pincelada } from '#regras/lodo/forma-da-passada';
import { pegarLodoLimpo } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';

const texturaMolhada = criarImagemDaGrade();

/** Os mesmos para o material do chão e o da água. */
export const UNIFORMES_DO_LODO = {
  /** A máscara fina: espessura, cordão e direção da passada. */
  uLama: { value: criarMascaraLimpa() },
  /** 0 ou 1 cobre a praça toda por igual (antes e depois); -1 usa a máscara. */
  uLamaToda: { value: -1 },
  uWet: { value: texturaMolhada },
  /** Quanto do escorrido das fachadas ainda resta, de 0 a 1. */
  uGrime: { value: 0 },
  /** Cor do lodo da região: 1, 1, 1 na praça; a feira é mais escura e roxa. */
  uSludgeTint: { value: new Vector3(1, 1, 1) },
  /** 1 onde há gramado que levanta depois de limpo (o parque). */
  uGrass: { value: 0 },
};

const numero = (valor: number): string => valor.toFixed(3);

/** Declaração e leitura do lodo nos materiais; quem usa já declara `uDetail`. */
export const GLSL_DO_LODO = /* glsl */ `
uniform sampler2D uLama, uWet;
uniform float uLamaToda;
uniform vec3 uSludgeTint;
vec4 sludgeDetail;
float wetAt(vec2 p) {
  return texture2D(uWet, (p - vec2(${LODO.xDaOrigem.toFixed(1)}, ${LODO.zDaOrigem.toFixed(1)})) / ${LODO.metros.toFixed(1)}).r;
}
vec4 lamaEm(vec2 p) {
  if (uLamaToda >= 0.) return vec4(uLamaToda, 0., 0., 0.);
  return texture2D(uLama, (p - vec2(${LODO.xDaOrigem.toFixed(1)}, ${LODO.zDaOrigem.toFixed(1)})) / ${LODO.metros.toFixed(1)});
}
float sludgeAt(vec2 p) {
  float m = lamaEm(p).r;
  if (m < .004) return 0.;
  sludgeDetail = texture2D(uDetail, p * .27);
  if (m > .996) return 1.;
  // Três estados de borda nítida: lodo grosso, película e chão. O detalhe entorta a borda só um pouco.
  float edge = m + (sludgeDetail.b * .6 + sludgeDetail.a * .4 - .5) * ${numero(CAMADAS.irregularidade)};
  float film = smoothstep(${numero(CAMADAS.peliculaAcimaDe)}, ${numero(CAMADAS.peliculaAcimaDe + CAMADAS.passagem)}, edge);
  float thick = smoothstep(${numero(CAMADAS.grossoAcimaDe)}, ${numero(CAMADAS.grossoAcimaDe + CAMADAS.passagem)}, edge);
  return mix(film * ${numero(CAMADAS.coberturaDaPelicula)}, 1., thick);
}
vec3 sludgeColor() {
  return mix(vec3(.085, .05, .024), vec3(.2, .13, .065), sludgeDetail.g * 1.15 - .12)
    * (.8 + .4 * sludgeDetail.b) * uSludgeTint;
}`;

/** Só para o antes e depois: cobre tudo de lodo, ou tira tudo, até chamar o retorno. */
export function lodoDaPrevia(sujo: boolean): () => void {
  const { uGrime, uLamaToda } = UNIFORMES_DO_LODO;
  const encardido = uGrime.value;
  uLamaToda.value = sujo ? 1 : 0;
  uGrime.value = sujo ? 1 : 0;
  return () => {
    uLamaToda.value = -1;
    uGrime.value = encardido;
  };
}

/** A passada deste quadro liga a cabeça de agora à do quadro anterior, se já estava limpando. */
function criarPassada() {
  const passada: Pincelada = { deX: 0, deZ: 0, paraX: 0, paraZ: 0, larguraEmMetros: 0 };
  let limpava = false;
  return (estado: EstadoDoJogo): Pincelada | null => {
    const { x, z, limpando } = estado.ferramentaDoChao;
    passada.deX = limpava ? passada.paraX : x;
    passada.deZ = limpava ? passada.paraZ : z;
    passada.paraX = x;
    passada.paraZ = z;
    passada.larguraEmMetros = esfregarLargura(estado);
    limpava = limpando;
    return limpando ? passada : null;
  };
}

export function criarDesenhoDoLodo(desenhista: WebGLRenderer, ajuste: AjusteDaQualidade) {
  const mascara = criarMascara(ajuste.ladoDaMascaraDaLama);
  const envio = criarEnvio(desenhista, mascara);
  const umidade = criarUmidade(texturaMolhada);
  const passar = criarPassada();
  let mostrado: Uint8Array | null = null;
  let versao = -1;
  return {
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      const { lodo } = estado;
      umidade.secar(dtEmSegundos);
      const passada = passar(estado);
      if (mostrado !== lodo.casas) {
        umidade.zerar();
        mostrado = lodo.casas;
        mascara.montar(lodo.casas);
        UNIFORMES_DO_LODO.uLama.value.dispose();
        UNIFORMES_DO_LODO.uLama.value = envio.textura;
        versao = -1;
      }
      if (passada) mascara.pintar(passada, lodo, estado.alvos);
      mascara.corrigir(lodo.casas, lodo.version, dtEmSegundos, umidade.molhar);
      if (versao !== lodo.version) {
        versao = lodo.version;
        UNIFORMES_DO_LODO.uGrime.value = 1 - pegarLodoLimpo(lodo);
      }
      envio.enviar();
    },
  };
}
