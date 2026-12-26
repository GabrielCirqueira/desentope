// Faz uma vez, ao abrir, a imagem do relevo da lama: altura, inclinação e tom. Calcular isso a cada
// quadro travava o jogo; ler pronto custa uma consulta por ponto.
import {
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
  ShaderMaterial,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { RELEVO_ASSADO } from '#configuracao/lodo/aparencia-da-lama';

const VERTICE =
  'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** Os períodos são inteiros de propósito: é o que faz a imagem se repetir sem emenda. */
const FRAGMENTO = /* glsl */ `
varying vec2 vUv;
float sorteio(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 uv, float casas, float semente) {
  vec2 p = uv * casas, i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  vec4 c = vec4(
    sorteio(mod(i, casas) + semente), sorteio(mod(i + vec2(1., 0.), casas) + semente),
    sorteio(mod(i + vec2(0., 1.), casas) + semente), sorteio(mod(i + 1., casas) + semente));
  return mix(mix(c.x, c.y, f.x), mix(c.z, c.w, f.x), f.y);
}
float soma(vec2 uv, float casas, float semente) {
  return ruido(uv, casas, semente) * .53 + ruido(uv, casas * 2., semente + 7.) * .27
    + ruido(uv, casas * 4., semente + 13.) * .13 + ruido(uv, casas * 8., semente + 29.) * .07;
}
// Dobrado no meio: em vez de ondas lisas, montinhos com vinco entre eles, como lama remexida.
float dobrado(vec2 uv, float casas, float semente) { return 1. - abs(2. * ruido(uv, casas, semente) - 1.); }
float carocos(vec2 uv) {
  vec2 torto = uv + (vec2(ruido(uv, 40., 41.), ruido(uv, 40., 53.)) - .5) * .02;
  return dobrado(torto, 36., 3.) * .5 + dobrado(torto, 78., 11.) * .32 + ruido(uv, 170., 19.) * .18;
}
float altura(vec2 uv) {
  return max(.035, .075 * (.45 + 1.05 * soma(uv, 14., 0.)) + .085 * (carocos(uv) - .55) + .009 * (soma(uv, 190., 17.) - .5));
}
void main() {
  float e = .02, d = e / ${RELEVO_ASSADO.metros.toFixed(1)};
  float tom = smoothstep(.34, .78, carocos(vUv) * .8 + soma(vUv, 190., 17.) * .2);
  gl_FragColor = vec4(altura(vUv),
    (altura(vUv + vec2(d, 0.)) - altura(vUv - vec2(d, 0.))) / (2. * e),
    (altura(vUv + vec2(0., d)) - altura(vUv - vec2(0., d))) / (2. * e), tom);
}`;

export function assarLama(desenhista: WebGLRenderer): WebGLRenderTarget {
  const lado = RELEVO_ASSADO.ladoEmPontos;
  const alvo = new WebGLRenderTarget(lado, lado, {
    type: HalfFloatType,
    wrapS: RepeatWrapping,
    wrapT: RepeatWrapping,
    magFilter: LinearFilter,
    minFilter: LinearMipmapLinearFilter,
    generateMipmaps: true,
    depthBuffer: false,
  });
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    depthTest: false,
    toneMapped: false,
  });
  const folha = new Mesh(new PlaneGeometry(2, 2), material);
  folha.frustumCulled = false;
  const anterior = desenhista.getRenderTarget();
  desenhista.setRenderTarget(alvo);
  desenhista.render(folha, new OrthographicCamera());
  desenhista.setRenderTarget(anterior);
  folha.geometry.dispose();
  material.dispose();
  return alvo;
}
