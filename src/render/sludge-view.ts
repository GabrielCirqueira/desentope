// O lodo no desenho: a grade das regras vira uma imagem que o chão e a água leem.
import { DataTexture, LinearFilter, RedFormat, UnsignedByteType } from 'three';
import { SLUDGE } from '../config/sludge';
import { getSludgeCleared, type Sludge } from '../sim/sludge';

/** Antes de haver partida a praça aparece limpa: uma imagem de um ponto, zerada. */
const texture = new DataTexture(new Uint8Array(1), 1, 1, RedFormat, UnsignedByteType);
texture.magFilter = LinearFilter;
texture.minFilter = LinearFilter;
texture.unpackAlignment = 1;
texture.needsUpdate = true;

/** Os mesmos para o material do chão e o da água. */
export const SLUDGE_UNIFORMS = {
  uSludge: { value: texture },
  /** Quanto do escorrido das fachadas ainda resta, de 0 a 1. */
  uGrime: { value: 0 },
};

/** Declaração e leitura do lodo nos materiais; quem usa já declara `uDetail`. */
export const SLUDGE_GLSL = /* glsl */ `
uniform sampler2D uSludge;
vec4 sludgeDetail;
float sludgeAt(vec2 p) {
  float m = texture2D(uSludge, (p - vec2(${SLUDGE.originX.toFixed(1)}, ${SLUDGE.originZ.toFixed(1)})) / ${SLUDGE.meters.toFixed(1)}).r;
  if (m < .004) return 0.;
  // A borda é irregular: o detalhe empurra o limite para um lado e para o outro.
  sludgeDetail = texture2D(uDetail, p * .27);
  return m > .996 ? 1. : smoothstep(.42, .58, m + (sludgeDetail.b * .6 + sludgeDetail.a * .4 - .5) * .5);
}
vec3 sludgeColor() {
  return mix(vec3(.085, .05, .024), vec3(.2, .13, .065), sludgeDetail.g * 1.15 - .12)
    * (.8 + .4 * sludgeDetail.b);
}`;

export function createSludgeView() {
  let shown: Uint8Array | null = null;
  let version = -1;
  return {
    /** Só reenvia a imagem no quadro em que a grade mudou. */
    update(sludge: Sludge): void {
      if (shown !== sludge.cells) {
        shown = sludge.cells;
        texture.dispose();
        texture.image = { data: sludge.cells, width: SLUDGE.gridSize, height: SLUDGE.gridSize };
        version = -1;
      }
      if (version === sludge.version) return;
      version = sludge.version;
      texture.needsUpdate = true;
      SLUDGE_UNIFORMS.uGrime.value = 1 - getSludgeCleared(sludge);
    },
  };
}
