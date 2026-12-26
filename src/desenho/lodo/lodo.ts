// O lodo no desenho: a grade das regras vira uma imagem que o chão e a água leem.
import { DataTexture, LinearFilter, RedFormat, UnsignedByteType, Vector3 } from 'three';
import { WET } from '#configuracao/lixo/sensacao-da-puxada';
import { SLUDGE } from '#configuracao/lodo/lodo';
import { getSludgeCleared, type Sludge } from '#regras/lodo/lodo';

/** Antes de haver partida a praça aparece limpa: uma imagem de um ponto, zerada. */
const texture = new DataTexture(new Uint8Array(1), 1, 1, RedFormat, UnsignedByteType);
texture.magFilter = LinearFilter;
texture.minFilter = LinearFilter;
texture.unpackAlignment = 1;
texture.needsUpdate = true;

/** Quanto de brilho molhado resta em cada casa: acende onde o lodo saiu e apaga sozinho. */
const wetTexture = new DataTexture(new Uint8Array(1), 1, 1, RedFormat, UnsignedByteType);
wetTexture.magFilter = LinearFilter;
wetTexture.minFilter = LinearFilter;
wetTexture.unpackAlignment = 1;
wetTexture.needsUpdate = true;

function createWetness() {
  const size = SLUDGE.gridSize;
  const wet = new Uint8Array(size * size);
  const before = new Uint8Array(size * size);
  let drying = 0;
  let frames = 0;
  let owed = 0;
  wetTexture.dispose();
  wetTexture.image = { data: wet, width: size, height: size };
  wetTexture.needsUpdate = true;
  return {
    reset(cells: Uint8Array): void {
      before.set(cells);
      wet.fill(0);
      drying = 0;
      wetTexture.needsUpdate = true;
    },
    soak(cells: Uint8Array): void {
      for (let k = 0; k < cells.length; k++) {
        const now = cells[k] ?? 0;
        if (now < (before[k] ?? 0) && now < WET.cleanBelow) {
          wet[k] = 255;
          drying = WET.drySeconds;
        }
        before[k] = now;
      }
    },
    dry(dtSeconds: number): void {
      if (drying <= 0) return;
      owed += (255 * dtSeconds) / WET.drySeconds;
      if (++frames % WET.everyFrames !== 0) return;
      const step = Math.floor(owed);
      owed -= step;
      drying -= (step / 255) * WET.drySeconds;
      for (let k = 0; k < wet.length; k++) if (wet[k]) wet[k] = Math.max(0, (wet[k] ?? 0) - step);
      wetTexture.needsUpdate = true;
    },
  };
}

/** Os mesmos para o material do chão e o da água. */
export const SLUDGE_UNIFORMS = {
  uSludge: { value: texture },
  uWet: { value: wetTexture },
  /** Quanto do escorrido das fachadas ainda resta, de 0 a 1. */
  uGrime: { value: 0 },
  /** Cor do lodo da região: 1, 1, 1 na praça; a feira é mais escura e roxa. */
  uSludgeTint: { value: new Vector3(1, 1, 1) },
  /** 1 onde há gramado que levanta depois de limpo (o parque). */
  uGrass: { value: 0 },
};

/** Declaração e leitura do lodo nos materiais; quem usa já declara `uDetail`. */
export const SLUDGE_GLSL = /* glsl */ `
uniform sampler2D uSludge, uWet;
uniform vec3 uSludgeTint;
vec4 sludgeDetail;
float wetAt(vec2 p) {
  return texture2D(uWet, (p - vec2(${SLUDGE.originX.toFixed(1)}, ${SLUDGE.originZ.toFixed(1)})) / ${SLUDGE.meters.toFixed(1)}).r;
}
float sludgeAt(vec2 p) {
  float m = texture2D(uSludge, (p - vec2(${SLUDGE.originX.toFixed(1)}, ${SLUDGE.originZ.toFixed(1)})) / ${SLUDGE.meters.toFixed(1)}).r;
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
export function previewSludge(dirty: boolean): () => void {
  const image = texture.image as { data: Uint8Array; width: number; height: number };
  const grime = SLUDGE_UNIFORMS.uGrime.value;
  texture.image = {
    ...image,
    data: new Uint8Array(image.data.length).fill(dirty ? SLUDGE.full : 0),
  };
  texture.needsUpdate = true;
  SLUDGE_UNIFORMS.uGrime.value = dirty ? 1 : 0;
  return () => {
    texture.image = image;
    texture.needsUpdate = true;
    SLUDGE_UNIFORMS.uGrime.value = grime;
  };
}

export function createSludgeView() {
  let shown: Uint8Array | null = null;
  let version = -1;
  const wetness = createWetness();
  return {
    /** Só reenvia a imagem no quadro em que a grade mudou. */
    update(sludge: Sludge, dtSeconds: number): void {
      wetness.dry(dtSeconds);
      if (shown !== sludge.cells) {
        wetness.reset(sludge.cells);
        shown = sludge.cells;
        texture.dispose();
        texture.image = { data: sludge.cells, width: SLUDGE.gridSize, height: SLUDGE.gridSize };
        version = -1;
      }
      if (version === sludge.version) return;
      version = sludge.version;
      wetness.soak(sludge.cells);
      texture.needsUpdate = true;
      SLUDGE_UNIFORMS.uGrime.value = 1 - getSludgeCleared(sludge);
    },
  };
}
