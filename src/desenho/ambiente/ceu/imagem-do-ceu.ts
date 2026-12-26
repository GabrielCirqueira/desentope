import {
  BackSide,
  CubeCamera,
  HalfFloatType,
  Mesh,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  WebGLCubeRenderTarget,
  type WebGLRenderer,
} from 'three';
import { LOOK } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import type { SkyView } from '#desenho/ambiente/ceu/ceu';

const VERTEX = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

// O alfa da imagem guarda quanto de nuvem há ali, para o sol sumir atrás dela.
const FRAGMENT = /* glsl */ `
uniform samplerCube uImage;
uniform vec3 uSun;
uniform float uTurn;
varying vec3 vDir;
void main(){
  vec3 n = normalize(vDir);
  float c = cos(uTurn), t = sin(uTurn);
  vec4 sky = textureCube(uImage, vec3(c * n.x - t * n.z, n.y, t * n.x + c * n.z));
  float s = max(dot(n, uSun), 0.);
  vec3 color = sky.rgb + vec3(1., .72, .4) * (pow(s, 8.) * .22 + pow(s, 64.) * .35) * (1. - sky.a * .92);
  color += vec3(1., .9, .7) * smoothstep(.9994, .9998, s) * 8. * (1. - sky.a);
  gl_FragColor = vec4(color, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** O que, ao mudar, pede uma imagem nova. */
function snapshot({ top, mid, horizon, sunDirection }: SkyView, cover: number): number[] {
  return [top, mid, horizon]
    .flatMap((color) => [color.r, color.g, color.b])
    .concat(sunDirection.x, sunDirection.y, sunDirection.z, cover);
}

/**
 * As nuvens são calculadas uma vez, numa imagem, e refeitas só quando o clima muda. Na tela sobra
 * uma consulta por pixel; o movimento das nuvens vira um giro lento da imagem.
 */
export function createSkyImage(renderer: WebGLRenderer, source: SkyView): SkyView {
  const painter = source.mesh.material as ShaderMaterial;
  painter.defines = { BAKE: '' };
  const painting = new Scene();
  painting.add(source.mesh);
  const target = new WebGLCubeRenderTarget(LOOK.skyImagePixels, {
    type: HalfFloatType,
    depthBuffer: false,
  });
  const camera = new CubeCamera(0.1, LOOK.skyDomeRadiusMeters * 2, target);
  const turn = { value: 0 };
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uImage: { value: target.texture },
      uSun: { value: source.sunDirection },
      uTurn: turn,
    },
  });
  const geometry = new SphereGeometry(LOOK.skyDomeRadiusMeters, 16, 8);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  // Por último entre os sólidos: só pinta os pixels em que o céu aparece.
  mesh.renderOrder = 10;

  let cover = (painter.uniforms.uCover as { value: number }).value;
  let painted: number[] = [];
  const repaint = (): void => {
    const now = snapshot(source, cover);
    const change = Math.max(...now.map((value, i) => Math.abs(value - (painted[i] ?? Infinity))));
    if (change <= LOOK.skyRebakeDelta) return;
    painted = now;
    camera.update(renderer, painting);
  };

  return {
    mesh,
    top: source.top,
    mid: source.mid,
    horizon: source.horizon,
    sunDirection: source.sunDirection,
    setCover(value) {
      cover = value;
      source.setCover(value);
    },
    tick(frameSeconds) {
      turn.value += frameSeconds * LOOK.cloudDriftPerSecond;
      repaint();
    },
    dispose() {
      target.dispose();
      geometry.dispose();
      material.dispose();
      source.dispose();
    },
  };
}
