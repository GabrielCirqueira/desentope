// Sorteio pronto numa imagem, para os sombreadores não calcularem.
import { DataTexture, LinearFilter, RedFormat, RepeatWrapping, UnsignedByteType } from 'three';

const TAMANHO = 256;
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
function criarTexturaDoRuido(): DataTexture {
  const dados = new Uint8Array(TAMANHO * TAMANHO);
  // A segunda metade vale pelas células negativas, porque a textura se repete.
  const celula = (i: number): number => (i < TAMANHO / 2 ? i : i - TAMANHO);
  for (let y = 0; y < TAMANHO; y++) {
    for (let x = 0; x < TAMANHO; x++)
      dados[y * TAMANHO + x] = Math.round(hash(celula(x), celula(y)) * 255);
  }
  const textura = new DataTexture(dados, TAMANHO, TAMANHO, RedFormat, UnsignedByteType);
  textura.wrapS = RepeatWrapping;
  textura.wrapT = RepeatWrapping;
  textura.magFilter = LinearFilter;
  textura.minFilter = LinearFilter;
  textura.needsUpdate = true;
  return textura;
}

export const UNIFORME_DO_RUIDO = { value: criarTexturaDoRuido() };

/** `vn` é o ruído suave: a curva entra na coordenada e a placa mistura as quatro células. */
export const GLSL_DO_RUIDO_DO_VALOR = /* glsl */ `
uniform sampler2D uNoise;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return textureLod(uNoise,(i+f+.5)/${TAMANHO}.,0.).r;}
`;
