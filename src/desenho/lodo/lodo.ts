// O lodo no desenho: a grade das regras vira uma imagem que o chão e a água leem.
import { Vector3 } from 'three';
import { LODO } from '#configuracao/lodo/lodo';
import { CAMADAS_DO_LODO as CAMADAS } from '#configuracao/lodo/sensacao-de-limpar';
import { criarGradeMostrada, criarImagemDaGrade, criarUmidade } from '#desenho/lodo/rastro-molhado';
import { type Lodo, pegarLodoLimpo } from '#regras/lodo/grade-do-lodo';

/** Antes de haver partida a praça aparece limpa: uma imagem de um ponto, zerada. */
const textura = criarImagemDaGrade();
const texturaMolhada = criarImagemDaGrade();

/** Os mesmos para o material do chão e o da água. */
export const UNIFORMES_DO_LODO = {
  uSludge: { value: textura },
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
uniform sampler2D uSludge, uWet;
uniform vec3 uSludgeTint;
vec4 sludgeDetail;
float wetAt(vec2 p) {
  return texture2D(uWet, (p - vec2(${LODO.xDaOrigem.toFixed(1)}, ${LODO.zDaOrigem.toFixed(1)})) / ${LODO.metros.toFixed(1)}).r;
}
float sludgeAt(vec2 p) {
  float m = texture2D(uSludge, (p - vec2(${LODO.xDaOrigem.toFixed(1)}, ${LODO.zDaOrigem.toFixed(1)})) / ${LODO.metros.toFixed(1)}).r;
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
  const imagem = textura.image as { data: Uint8Array; width: number; height: number };
  const encardido = UNIFORMES_DO_LODO.uGrime.value;
  textura.image = {
    ...imagem,
    data: new Uint8Array(imagem.data.length).fill(sujo ? LODO.full : 0),
  };
  textura.needsUpdate = true;
  UNIFORMES_DO_LODO.uGrime.value = sujo ? 1 : 0;
  return () => {
    textura.image = imagem;
    textura.needsUpdate = true;
    UNIFORMES_DO_LODO.uGrime.value = encardido;
  };
}

export function criarDesenhoDoLodo() {
  let mostrado: Uint8Array | null = null;
  let versao = -1;
  const umidade = criarUmidade(texturaMolhada);
  const grade = criarGradeMostrada(textura, umidade.molhar);
  return {
    /** Só reenvia a imagem enquanto a tela ainda corre atrás da grade. */
    atualizar(lodo: Lodo, dtEmSegundos: number): void {
      umidade.secar(dtEmSegundos);
      if (mostrado !== lodo.casas) {
        umidade.zerar();
        mostrado = lodo.casas;
        grade.copiar(lodo.casas);
        versao = -1;
      }
      if (versao !== lodo.version) {
        versao = lodo.version;
        grade.comparar(lodo.casas);
        UNIFORMES_DO_LODO.uGrime.value = 1 - pegarLodoLimpo(lodo);
      }
      grade.correr(lodo.casas, dtEmSegundos);
    },
  };
}
