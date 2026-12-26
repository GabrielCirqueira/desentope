import {
  Color,
  Frustum,
  Matrix4,
  Mesh,
  type PerspectiveCamera,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector2,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { WORLD } from '#configuracao/agua/agua-na-tela';
import { LOOK } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { FINALE_VIEW } from '#configuracao/final/cena-final';
import type { QualityPreset } from '#configuracao/qualidade/niveis';
import type { LowArea } from '#configuracao/regioes/mapa';
import { createReflection, type Reflection } from '#desenho/agua/reflexo';
import { getDetailTexture } from '#desenho/ambiente/materiais/textura-de-detalhe';
import { FOG_THEN_TONE } from '#desenho/ambiente/materiais/tom-de-cor';
import { WHIRL_FRAGMENT, WHIRL_VERTEX } from '#desenho/efeitos/redemoinho';
import { SLUDGE_GLSL, SLUDGE_UNIFORMS } from '#desenho/lodo/lodo';

const W = LOOK.water;
const g = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : `${n}`);

const VERTEX = /* glsl */ `
#include <fog_pars_vertex>
uniform mat4 uReflectMatrix;
varying vec3 vWorld;
varying vec4 vReflect;
${WHIRL_VERTEX}
void main() {
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  vWorld.y -= whirlDip(vWorld.xz);
  vReflect = uReflectMatrix * vec4(vWorld, 1.0);
  vec4 mvPosition = viewMatrix * vec4(vWorld, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const FRAGMENT = /* glsl */ `
#include <fog_pars_fragment>
uniform sampler2D uReflection, uDetail;
uniform float uReflectOn, uOpacity, uTime, uHeight;
uniform vec3 uColor, uSun, uSkyTop, uSkyHorizon;
uniform vec2 uCenter, uHalf;
varying vec3 vWorld;
varying vec4 vReflect;
${WHIRL_FRAGMENT}
${SLUDGE_GLSL}
void main() {
  // Duas ondinhas da imagem de detalhe, andando em direções diferentes.
  vec2 a = texture2D(uDetail, vWorld.xz * ${g(W.rippleScale * 0.19)} + uTime * vec2(.008, .005)).ba;
  vec2 b = texture2D(uDetail, vWorld.zx * ${g(W.rippleScale * 0.31)} - uTime * vec2(.006, .01)).ab;
  float dist = distance(cameraPosition, vWorld), k = 1. / (1. + dist * .07);
  vec2 q = (a + b - 1.) * k;
  vec3 n = normalize(vec3(q.x * .24, 1., q.y * .24));
  vec3 v = normalize(cameraPosition - vWorld);
  float fresnel = .03 + .97 * pow(1. - max(dot(n, v), 0.), 4.2);
  vec3 r = reflect(-v, n);
  vec3 skyOnly = mix(uSkyHorizon, uSkyTop, smoothstep(0., .6, r.y));
  vec2 uv = vReflect.xy / vReflect.w + q * ${g(W.rippleStrength)};
  vec3 mirror = mix(skyOnly, texture2D(uReflection, uv).rgb, uReflectOn);
  vec3 body = mix(uColor * ${g(W.shallowFactor)}, uColor * ${g(W.deepFactor)}, smoothstep(.05, .9, 1. - v.y));
  float patches = texture2D(uDetail, vWorld.xz * .09).g;
  body *= .82 + .3 * patches;
  float glint = pow(max(dot(r, uSun), 0.), 220.);
  vec3 color = mix(body * .62, mirror, clamp(fresnel * 1.05, 0., .9)) + vec3(1., .86, .62) * glint * 5.;
  float edge = min(uHalf.x - abs(vWorld.x - uCenter.x), uHalf.y - abs(vWorld.z - uCenter.y));
  float foam = smoothstep(${g(W.foamMeters)}, 0., edge + (a.x - .5) * .14);
  color = mix(color, vec3(.86, .93, .92), foam * .5);
  float alpha = max(mix(uOpacity * .72, .97, clamp(fresnel * 1.6, 0., 1.)), foam * .7);
  // Até poucos centímetros vira poça: a água some em manchas, com a borda irregular.
  float puddle = uHeight < ${g(W.puddleMeters)}
    ? clamp(uHeight / ${g(W.puddleMeters)} * 1.6 + (patches - .6) * 1.6, 0., 1.) : 1.;
  color += whirlStripes(vWorld.xz, uTime);
  // Na parte alagada o lodo é uma nata na superfície, com uma linha de espuma na borda.
  float sludge = sludgeAt(vWorld.xz + q * .12);
  if (sludge > 0.) {
    vec3 scum = sludgeColor() * vec3(.62, .72, .5) * (.9 + .5 * max(n.y, 0.)) + mirror * fresnel * .18;
    color = mix(color, scum, sludge);
    color = mix(color, vec3(.6, .58, .48), sludge * (1. - sludge) * 2.2);
    alpha = mix(alpha, 1., sludge);
  }
  gl_FragColor = vec4(color, alpha * puddle);
  ${FOG_THEN_TONE}
}`;

export interface WaterView {
  readonly mesh: Mesh;
  /** Cor da água, para o clima mudar. */
  readonly color: Color;
  setArea(area: LowArea): void;
  update(heightMeters: number, frameSeconds: number, sunDirection: Vector3): void;
  /** Força do redemoinho, de 0 a 1. */
  setSwirl(strength: number): void;
  /** Desenha o reflexo, no nível em que a água o tem. */
  reflect(scene: Scene, camera: PerspectiveCamera): void;
  dispose(): void;
}

export interface WaterSky {
  top: Color;
  horizon: Color;
}

const frustum = new Frustum();
const viewProjection = new Matrix4();

function seesWater(camera: PerspectiveCamera, water: Mesh): boolean {
  camera.updateMatrixWorld();
  viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  // O recorte usa a esfera em volta da folha d'água, que já acompanha a altura dela.
  return frustum.setFromProjectionMatrix(viewProjection).intersectsObject(water);
}

function reflectionUniforms(reflection: Reflection) {
  return {
    uReflection: { value: reflection.texture },
    uReflectMatrix: { value: reflection.matrix },
    uReflectOn: { value: 1 },
  };
}

/** A água cobre só a parte baixa da praça e reflete o que está acima dela. */
export function createWaterView(
  area: LowArea,
  sky: WaterSky,
  renderer: WebGLRenderer,
  quality: QualityPreset['reflection'],
): WaterView {
  const reflection = createReflection(renderer, quality);
  const time = { value: 0 };
  const swirl = { value: 0 };
  const height = { value: 0 };
  const sun = { value: new Vector3(0, 1, 0) };
  const baseWidth = area.widthMeters;
  const baseDepth = area.depthMeters;
  const center = new Vector2(area.centerX, area.centerZ);
  const half = new Vector2(area.widthMeters / 2, area.depthMeters / 2);
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      uDetail: { value: getDetailTexture() },
      uColor: { value: new Color(WORLD.waterColor) },
      uOpacity: { value: WORLD.waterOpacity },
      uTime: time,
      uHeight: height,
      uSwirl: swirl,
      uSun: sun,
      uSkyTop: { value: sky.top },
      uSkyHorizon: { value: sky.horizon },
      uCenter: { value: center },
      uHalf: { value: half },
      ...reflectionUniforms(reflection),
      ...SLUDGE_UNIFORMS,
    },
    transparent: true,
    depthWrite: false,
    fog: true,
  });
  const { segments } = FINALE_VIEW.whirlpool;
  const mesh = new Mesh(
    new PlaneGeometry(area.widthMeters, area.depthMeters, segments, segments).rotateX(-Math.PI / 2),
    material,
  );
  mesh.position.set(area.centerX, 0, area.centerZ);
  mesh.renderOrder = 1;

  return {
    mesh,
    color: (material.uniforms.uColor as { value: Color }).value,
    setArea(next) {
      mesh.position.x = next.centerX;
      mesh.position.z = next.centerZ;
      mesh.scale.set(next.widthMeters / baseWidth, 1, next.depthMeters / baseDepth);
      center.set(next.centerX, next.centerZ);
      half.set(next.widthMeters / 2, next.depthMeters / 2);
    },
    update(heightMeters, frameSeconds, sunDirection) {
      mesh.position.y = heightMeters;
      height.value = heightMeters;
      // Praça seca: sem a folha d'água piscando rente ao piso.
      mesh.visible = heightMeters > W.visibleAboveMeters;
      time.value += frameSeconds;
      sun.value.copy(sunDirection);
    },
    setSwirl(strength) {
      swirl.value = strength;
    },
    reflect(scene, camera) {
      // Sem água na tela, o reflexo não precisa ser refeito.
      if (mesh.visible && seesWater(camera, mesh)) {
        reflection.render(scene, camera, mesh.position.y, mesh);
      }
    },
    dispose() {
      reflection.dispose();
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
