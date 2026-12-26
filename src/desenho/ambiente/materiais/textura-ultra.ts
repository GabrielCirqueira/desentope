// A textura do Ultra: 16 desenhos (madeira, reboco, pedra...) numa imagem em camadas. Cada ponta do
// modelo traz em `_detalhe` a posição no desenho (x, y) e, em z, a camada mais a força.
import {
  BufferAttribute,
  type BufferGeometry,
  DataArrayTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  type Object3D,
  RepeatWrapping,
} from 'three';
import { CARTOON } from '#configuracao/ambiente/estilos-de-luz';
import { glsl } from '#desenho/ambiente/materiais/trechos-do-sombreador';

/** A ordem está em public/texturas/camadas.json. */
const CAMADAS = 16;

async function lerImagem(nome: string): Promise<ImageData> {
  const resposta = await fetch(`texturas/${nome}`);
  if (!resposta.ok) throw new Error(`texturas/${nome}: ${resposta.status}`);
  const imagem = await createImageBitmap(await resposta.blob(), {
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
  });
  const { width: largura, height: altura } = imagem;
  const tela = document.createElement('canvas');
  tela.width = largura;
  tela.height = altura;
  const pincel = tela.getContext('2d', { willReadFrequently: true });
  if (!pincel) throw new Error('Sem tela 2D para ler a textura');
  pincel.drawImage(imagem, 0, 0);
  imagem.close();
  return pincel.getImageData(0, 0, largura, altura);
}

/** Junta a cor (RGB) e a altura do relevo (A). Quem carrega solta com `dispose()`. */
export async function carregarTexturaUltra(): Promise<DataArrayTexture> {
  const [cor, relevo] = await Promise.all([
    lerImagem('ultra-cor.webp'),
    lerImagem('ultra-relevo.webp'),
  ]);
  const pontos = new Uint8Array(cor.data);
  for (let i = 3; i < pontos.length; i += 4) pontos[i] = relevo.data[i - 3] ?? 128;
  const textura = new DataArrayTexture(pontos, cor.width, cor.height / CAMADAS, CAMADAS);
  textura.wrapS = RepeatWrapping;
  textura.wrapT = RepeatWrapping;
  textura.minFilter = LinearMipmapLinearFilter;
  textura.magFilter = LinearFilter;
  textura.anisotropy = 4;
  textura.generateMipmaps = true;
  textura.needsUpdate = true;
  return textura;
}

/** A versão de longe não traz o atributo: zeros querem dizer "sem textura", e ela junta com a de perto. */
export function garantirDetalhe(raiz: Object3D): void {
  raiz.traverse((objeto) => {
    if (!(objeto instanceof Mesh)) return;
    const geometria = objeto.geometry as BufferGeometry;
    if (geometria.getAttribute('_detalhe')) return;
    const zeros = new Float32Array(geometria.getAttribute('position').count * 3);
    geometria.setAttribute('_detalhe', new BufferAttribute(zeros, 3));
  });
}

export const VERTICE_DO_ULTRA = /* glsl */ `
#ifdef COM_DETALHE
attribute vec3 _detalhe;
varying vec3 vDetail;
#endif`;

export const FUNCOES_DO_ULTRA = /* glsl */ `
#ifdef COM_DETALHE
uniform sampler2DArray uUltra;
varying vec3 vDetail;
#endif`;

/** `ultra` é a força da textura neste ponto; onde ela existe, o grão do Normal não entra. */
export const COR_DO_ULTRA = /* glsl */ `
float ultra = 0.;
#ifdef COM_DETALHE
vec2 detailX = dFdx(vDetail.xy), detailY = dFdy(vDetail.xy);
vec3 worldX = dFdx(vW), worldY = dFdy(vW);
float layer = floor(vDetail.z + .01);
float ultraHigh = .5;
ultra = clamp((vDetail.z - layer) / .9, 0., 1.) * step(.5, layer);
if (ultra > .01) {
  vec4 spotOf = textureGrad(uUltra, vec3(vDetail.xy, layer), detailX, detailY);
  ultraHigh = spotOf.a;
  color *= mix(vec3(1.), spotOf.rgb * 2., ultra * mix(1., ${glsl(CARTOON.textura)}, uCartoon));
}
#endif`;

/** Tirado da altura da textura, sem mapa de normais; some com a distância. */
export const RELEVO_DO_ULTRA = /* glsl */ `
#ifdef COM_DETALHE
float bump = (1. - mudQ) * ultra * (1. - uCartoon) * (1. - smoothstep(9., 20., distance(cameraPosition, vW)));
if (bump > .01) {
  float upX = textureGrad(uUltra, vec3(vDetail.xy + detailX, layer), detailX, detailY).a - ultraHigh;
  float upY = textureGrad(uUltra, vec3(vDetail.xy + detailY, layer), detailX, detailY).a - ultraHigh;
  vec3 r1 = cross(worldY, n), r2 = cross(n, worldX);
  float det = dot(worldX, r1) * face;
  float meters = clamp((length(worldX) + length(worldY)) / max(length(detailX) + length(detailY), 1e-6), .01, 4.);
  n = normalize(abs(det) * n - sign(det) * (upX * r1 + upY * r2) * (.009 * meters * bump));
  normal = normalize((viewMatrix * vec4(n, 0.)).xyz);
}
rough = clamp(rough + (.5 - ultraHigh) * .35 * ultra * (1. - mudQ), .04, 1.);
#endif`;
