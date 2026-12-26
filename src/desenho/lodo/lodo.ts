// O lodo no desenho: a grade das regras vira uma imagem que o chão e a água leem.
import { DataTexture, LinearFilter, RedFormat, UnsignedByteType, Vector3 } from 'three';
import { MOLHADO } from '#configuracao/lixo/sensacao-da-puxada';
import { LODO } from '#configuracao/lodo/lodo';
import { type Lodo, pegarLodoLimpo } from '#regras/lodo/grade-do-lodo';

/** Antes de haver partida a praça aparece limpa: uma imagem de um ponto, zerada. */
const textura = new DataTexture(new Uint8Array(1), 1, 1, RedFormat, UnsignedByteType);
textura.magFilter = LinearFilter;
textura.minFilter = LinearFilter;
textura.unpackAlignment = 1;
textura.needsUpdate = true;

/** Quanto de brilho molhado resta em cada casa: acende onde o lodo saiu e apaga sozinho. */
const texturaMolhada = new DataTexture(new Uint8Array(1), 1, 1, RedFormat, UnsignedByteType);
texturaMolhada.magFilter = LinearFilter;
texturaMolhada.minFilter = LinearFilter;
texturaMolhada.unpackAlignment = 1;
texturaMolhada.needsUpdate = true;

function criarUmidade() {
  const tamanho = LODO.tamanhoDaGrade;
  const molhado = new Uint8Array(tamanho * tamanho);
  const antes = new Uint8Array(tamanho * tamanho);
  let secando = 0;
  let quadros = 0;
  let devido = 0;
  texturaMolhada.dispose();
  texturaMolhada.image = { data: molhado, width: tamanho, height: tamanho };
  texturaMolhada.needsUpdate = true;
  return {
    zerar(casas: Uint8Array): void {
      antes.set(casas);
      molhado.fill(0);
      secando = 0;
      texturaMolhada.needsUpdate = true;
    },
    encharcar(casas: Uint8Array): void {
      for (let k = 0; k < casas.length; k++) {
        const agora = casas[k] ?? 0;
        if (agora < (antes[k] ?? 0) && agora < MOLHADO.limpoAbaixo) {
          molhado[k] = 255;
          secando = MOLHADO.secoEmSegundos;
        }
        antes[k] = agora;
      }
    },
    seco(dtEmSegundos: number): void {
      if (secando <= 0) return;
      devido += (255 * dtEmSegundos) / MOLHADO.secoEmSegundos;
      if (++quadros % MOLHADO.quadrosDoIntervalo !== 0) return;
      const passo = Math.floor(devido);
      devido -= passo;
      secando -= (passo / 255) * MOLHADO.secoEmSegundos;
      for (let k = 0; k < molhado.length; k++)
        if (molhado[k]) molhado[k] = Math.max(0, (molhado[k] ?? 0) - passo);
      texturaMolhada.needsUpdate = true;
    },
  };
}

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
  // A borda é irregular: o detalhe empurra o limite para um lado e para o outro.
  sludgeDetail = texture2D(uDetail, p * .27);
  return m > .996 ? 1. : smoothstep(.42, .58, m + (sludgeDetail.b * .6 + sludgeDetail.a * .4 - .5) * .5);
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
  const umidade = criarUmidade();
  return {
    /** Só reenvia a imagem no quadro em que a grade mudou. */
    atualizar(lodo: Lodo, dtEmSegundos: number): void {
      umidade.seco(dtEmSegundos);
      if (mostrado !== lodo.casas) {
        umidade.zerar(lodo.casas);
        mostrado = lodo.casas;
        textura.dispose();
        textura.image = {
          data: lodo.casas,
          width: LODO.tamanhoDaGrade,
          height: LODO.tamanhoDaGrade,
        };
        versao = -1;
      }
      if (versao === lodo.version) return;
      versao = lodo.version;
      umidade.encharcar(lodo.casas);
      textura.needsUpdate = true;
      UNIFORMES_DO_LODO.uGrime.value = 1 - pegarLodoLimpo(lodo);
    },
  };
}
