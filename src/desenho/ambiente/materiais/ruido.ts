import { DataTexture, LinearFilter, RedFormat, RepeatWrapping, UnsignedByteType } from 'three';

const SIZE = 256;
const fr = Math.fround;
const fract = (x: number): number => fr(x - Math.floor(x));

/** O mesmo sorteio por célula que o shader faz (`h21`), com a precisão da placa de vídeo. */
function hash(x: number, y: number): number {
  const px = fract(fr(x * fr(123.34)));
  const py = fract(fr(y * fr(456.21)));
  const d = fr(fr(px * fr(px + fr(45.32))) + fr(py * fr(py + fr(45.32))));
  return fract(fr(fr(px + d) * fr(py + d)));
}

/**
 * Ruído pronto para o céu, a água e o piso. Calcular por pixel custava quatro sorteios por chamada,
 * dezenas de vezes em cada pixel; ler daqui custa uma consulta e dá o mesmo desenho.
 */
function createNoiseTexture(): DataTexture {
  const data = new Uint8Array(SIZE * SIZE);
  // A segunda metade vale pelas células negativas, porque a textura se repete.
  const cell = (i: number): number => (i < SIZE / 2 ? i : i - SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) data[y * SIZE + x] = Math.round(hash(cell(x), cell(y)) * 255);
  }
  const texture = new DataTexture(data, SIZE, SIZE, RedFormat, UnsignedByteType);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export const NOISE_UNIFORM = { value: createNoiseTexture() };

/** `vn` é o ruído suave: a curva entra na coordenada e a placa mistura as quatro células. */
export const VALUE_NOISE_GLSL = /* glsl */ `
uniform sampler2D uNoise;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return textureLod(uNoise,(i+f+.5)/${SIZE}.,0.).r;}
`;
