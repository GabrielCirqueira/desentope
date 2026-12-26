import {
  BackSide,
  CircleGeometry,
  Color,
  Fog,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { MOMENTS } from '#configuracao/ambiente/clima';
import { LIGHTING } from '#configuracao/ambiente/luz-fixa';
import { LOOK } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { createSkyImage } from '#desenho/ambiente/ceu/imagem-do-ceu';
import { NOISE_UNIFORM, VALUE_NOISE_GLSL } from '#desenho/ambiente/materiais/ruido';

const NOISE = /* glsl */ `
${VALUE_NOISE_GLSL}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;

const VERTEX = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const FRAGMENT = /* glsl */ `
uniform float uTime, uCover;
uniform vec3 uSun, uTop, uMid, uHorizon, uCloud, uCloudShade;
varying vec3 vDir;
${NOISE}
void main(){
  vec3 n = normalize(vDir);
  float y = max(n.y, 0.);
  vec3 c = mix(uHorizon, uMid, smoothstep(0., .22, y));
  c = mix(c, uTop, smoothstep(.16, .85, y));
  float s = max(dot(n, uSun), 0.);
  // Na imagem guardada o sol fica de fora: ele é desenhado na hora, para não girar com as nuvens.
  #ifndef BAKE
  c += vec3(1., .72, .4) * (pow(s, 8.) * .22 + pow(s, 64.) * .35);
  #endif
  vec2 p = n.xz / (n.y + .16) * 1.15 + uTime;
  float a = fbm(p * 1.3), b = fbm(p * 1.3 + uSun.xz * .16);
  float k = smoothstep(1. - uCover, 1. - uCover + .13, a) * smoothstep(.02, .2, n.y);
  vec3 cc = mix(uCloud * 1.08, uCloudShade, clamp((b - 1. + uCover) * 3.2, 0., 1.));
  cc += vec3(1., .8, .55) * pow(s, 6.) * .3;
  c = mix(c, cc, k * .92);
  #ifdef BAKE
  gl_FragColor = vec4(c, k);
  #else
  c += vec3(1., .9, .7) * smoothstep(.9994, .9998, s) * 8. * (1. - k);
  gl_FragColor = vec4(c, 1.);
  #endif
  #include <colorspace_fragment>
}`;

/** O que o clima muda no céu a cada momento. */
export interface SkyView {
  readonly mesh: Mesh;
  readonly top: Color;
  readonly mid: Color;
  readonly horizon: Color;
  readonly sunDirection: Vector3;
  setCover(cover: number): void;
  tick(frameSeconds: number): void;
  dispose(): void;
}

export function createSky(): SkyView {
  const first = MOMENTS[0];
  const time = { value: 0 };
  const cover = { value: first?.cloudCover ?? 0.5 };
  const top = new Color(first?.skyTopColor);
  const mid = new Color(first?.skyColor);
  const horizon = new Color(first?.horizonColor);
  const sunDirection = new Vector3(0, 1, 0);
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uNoise: NOISE_UNIFORM,
      uTime: time,
      uCover: cover,
      uSun: { value: sunDirection },
      uTop: { value: top },
      uMid: { value: mid },
      uHorizon: { value: horizon },
      uCloud: { value: new Color(LOOK.cloudColor) },
      uCloudShade: { value: new Color(LOOK.cloudShadeColor) },
    },
  });
  const { width, height } = LOOK.skyDomeSegments;
  const geometry = new SphereGeometry(LOOK.skyDomeRadiusMeters, width, height);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  // Por último entre os sólidos: só calcula as nuvens nos pixels em que o céu aparece.
  mesh.renderOrder = 10;
  return {
    mesh,
    top,
    mid,
    horizon,
    sunDirection,
    setCover(value) {
      cover.value = value;
    },
    tick(frameSeconds) {
      time.value += frameSeconds * LOOK.cloudDriftPerSecond;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

/** A luz que o céu dá aos materiais com reflexo: gerada uma vez e guardada na cena. */
function addEnvironment(scene: Scene, renderer: WebGLRenderer): void {
  const sky = createSky();
  const ground = new Mesh(
    new CircleGeometry(LOOK.environmentGroundRadiusMeters, 32).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: LOOK.environmentGroundColor }),
  );
  ground.position.y = LOOK.environmentGroundYMeters;
  const envScene = new Scene();
  envScene.add(sky.mesh, ground);
  const generator = new PMREMGenerator(renderer);
  scene.environment = generator.fromScene(envScene, LOOK.environmentBlurSigma).texture;
  generator.dispose();
  sky.dispose();
  ground.geometry.dispose();
  ground.material.dispose();
}

/** O céu em cúpula, a névoa e o ambiente. O clima muda as cores depois (weather.ts). */
export function addSky(scene: Scene, renderer: WebGLRenderer): SkyView {
  const sky = createSkyImage(renderer, createSky());
  scene.add(sky.mesh);
  scene.background = new Color(LIGHTING.skyColor);
  scene.fog = new Fog(LIGHTING.skyColor, LIGHTING.fogNearMeters, LIGHTING.fogFarMeters);
  addEnvironment(scene, renderer);
  return sky;
}
