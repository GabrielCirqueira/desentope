import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
  UnsignedByteType,
} from 'three';
import { LOOK } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

/** Lado da grade de sorteios. As frequências abaixo cabem nela, e a imagem se repete sem emenda. */
const GRID = 32;
/** Placas de piso por lado da imagem. */
const PLATES = 8;

function randomGrid(): Float32Array {
  const values = new Float32Array(GRID * GRID * 3);
  let seed = 5;
  for (let i = 0; i < values.length; i++) {
    seed = (seed * 16807) % 2147483647;
    values[i] = seed / 2147483647;
  }
  return values;
}

type Noise = (x: number, y: number, period: number, layer: number) => number;

/** Ruído suave que se repete a cada `period` casas. */
function valueNoise(random: Float32Array): Noise {
  return (x, y, period, layer) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const f = x - i;
    const g = y - j;
    const u = f * f * (3 - 2 * f);
    const v = g * g * (3 - 2 * g);
    const at = (a: number, b: number): number =>
      random[(b % period) * GRID + (a % period) + layer * GRID * GRID] ?? 0;
    return (
      (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
      (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
    );
  };
}

/** Vermelho: a placa de piso, com o tom dela, a junta e o grão. */
function plate(random: Float32Array, x: number, y: number, size: number): number {
  const u = x / size;
  const v = y / size;
  const row = Math.floor(v * PLATES);
  const shifted = u * PLATES + (row % 2) * 0.5;
  const fx = shifted - Math.floor(shifted);
  const fy = v * PLATES - row;
  const tone = random[(row * GRID + (Math.floor(shifted) % PLATES)) % (GRID * GRID)] ?? 0;
  const grain = random[GRID * GRID + ((x * 7 + y * 131) % (GRID * GRID))] ?? 0;
  const edge = (Math.min(fx, 1 - fx, fy, 1 - fy) * size) / PLATES;
  const joint = edge < 1 ? 0.66 : edge < 2 ? 0.86 : 1;
  return (0.8 + (tone - 0.5) * 0.17 + (grain - 0.5) * 0.05) * joint;
}

/** Verde: manchas grandes, em quatro tamanhos somados. */
function stain(noise: Noise, u: number, v: number): number {
  let sum = 0;
  let weight = 0.5;
  for (let octave = 0; octave < 4; octave++) {
    const cells = 4 << octave;
    sum += weight * noise(u * cells, v * cells, Math.min(cells, GRID), octave % 3);
    weight *= 0.5;
  }
  return sum * 1.05;
}

/**
 * Placas, manchas e grão numa imagem só, feita na abertura: ler uma vez por pixel custa muito menos
 * que calcular o ruído ali. Azul e alfa são dois ruídos para a borda molhada e a parede.
 */
function createDetailTexture(): DataTexture {
  const size = LOOK.surface.detailSizePixels;
  const random = randomGrid();
  const noise = valueNoise(random);
  const data = new Uint8Array(size * size * 4);
  const byte = (value: number): number => Math.round(Math.min(1, value) * 255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const k = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;
      data[k] = byte(plate(random, x, y, size));
      data[k + 1] = byte(stain(noise, u, v));
      data[k + 2] = byte(noise(u * 16, v * 16, 16, 1));
      data[k + 3] = byte(noise(u * GRID, v * GRID, GRID, 2));
    }
  }
  const texture = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = LOOK.surface.detailAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

let shared: DataTexture | null = null;

/** A mesma imagem serve o piso, a parede e a água. Fica até fechar o jogo, como a de ruído. */
export function getDetailTexture(): DataTexture {
  shared ??= createDetailTexture();
  return shared;
}
