import {
  Color,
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
import { FINALE_VIEW } from '../config/finale';
import type { LowArea } from '../config/layout';
import { LOOK } from '../config/look';
import { WORLD } from '../config/world';
import { WHIRL_FRAGMENT, WHIRL_VERTEX } from './effects/whirlpool';
import { createReflection, type Reflection } from './water-reflection';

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

const NOISE = /* glsl */ `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float waves(vec2 p, float t){return vn(p*1.7+t*.35)+vn(p*3.1-t*.42)*.5+vn(p*7.+t*.8)*.16;}
`;

const FRAGMENT = /* glsl */ `
#include <fog_pars_fragment>
uniform sampler2D uReflection;
uniform float uReflectOn, uOpacity, uTime, uHeight;
uniform vec3 uColor, uSun, uSkyTop, uSkyHorizon;
uniform vec2 uCenter, uHalf;
varying vec3 vWorld;
varying vec4 vReflect;
${NOISE}
${WHIRL_FRAGMENT}
void main() {
  vec2 p = vWorld.xz * ${g(W.rippleScale)} * 2.;
  float dist = distance(cameraPosition, vWorld), e = .06, k = 1. / (1. + dist * .07);
  vec3 n = normalize(vec3(
    (waves(p - vec2(e, 0.), uTime) - waves(p + vec2(e, 0.), uTime)) * k * .55, 1.,
    (waves(p - vec2(0., e), uTime) - waves(p + vec2(0., e), uTime)) * k * .55));
  vec3 v = normalize(cameraPosition - vWorld);
  float fresnel = .03 + .97 * pow(1. - max(dot(n, v), 0.), 4.2);
  vec3 r = reflect(-v, n);
  vec3 skyOnly = mix(uSkyHorizon, uSkyTop, smoothstep(0., .6, r.y));
  vec2 uv = vReflect.xy / vReflect.w + n.xz * ${g(W.rippleStrength)} * 1.6;
  vec3 mirror = mix(skyOnly, texture2D(uReflection, uv).rgb, uReflectOn);
  vec3 body = mix(uColor * ${g(W.shallowFactor)}, uColor * ${g(W.deepFactor)}, smoothstep(.05, .9, 1. - v.y));
  body *= .82 + .3 * fbm(vWorld.xz * .35);
  float glint = pow(max(dot(r, uSun), 0.), 420.);
  vec3 color = mix(body * .62, mirror, clamp(fresnel * 1.05, 0., .9)) + vec3(1., .86, .62) * glint * 5.;
  float edge = min(uHalf.x - abs(vWorld.x - uCenter.x), uHalf.y - abs(vWorld.z - uCenter.y));
  float foam = smoothstep(${g(W.foamMeters)}, 0., edge + (vn(vWorld.xz * 5. + uTime * .4) - .5) * .16);
  color = mix(color, vec3(.86, .93, .92), foam * .5);
  float alpha = max(mix(uOpacity * .72, .97, clamp(fresnel * 1.6, 0., 1.)), foam * .7);
  // Até poucos centímetros vira poça: a água some em manchas, com a borda irregular.
  float puddle = uHeight < ${g(W.puddleMeters)}
    ? clamp(uHeight / ${g(W.puddleMeters)} * 1.6 + (fbm(vWorld.xz * .6) - .6) * 1.6, 0., 1.) : 1.;
  color += whirlStripes(vWorld.xz, uTime);
  gl_FragColor = vec4(color, alpha * puddle);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

export interface WaterView {
  readonly mesh: Mesh;
  /** Cor da água, para o clima mudar. */
  readonly color: Color;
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

/** A água cobre só a parte baixa da praça. `renderer` só vem nos níveis com reflexo de verdade. */
export function createWaterView(
  area: LowArea,
  sky: WaterSky,
  renderer: WebGLRenderer | null,
): WaterView {
  const reflection: Reflection | null = renderer ? createReflection(renderer) : null;
  const time = { value: 0 };
  const swirl = { value: 0 };
  const height = { value: 0 };
  const sun = { value: new Vector3(0, 1, 0) };
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      uColor: { value: new Color(WORLD.waterColor) },
      uOpacity: { value: WORLD.waterOpacity },
      uTime: time,
      uHeight: height,
      uSwirl: swirl,
      uSun: sun,
      uSkyTop: { value: sky.top },
      uSkyHorizon: { value: sky.horizon },
      uCenter: { value: new Vector2(area.centerX, area.centerZ) },
      uHalf: { value: new Vector2(area.widthMeters / 2, area.depthMeters / 2) },
      uReflection: { value: reflection?.texture ?? null },
      uReflectMatrix: { value: reflection?.matrix ?? null },
      uReflectOn: { value: reflection ? 1 : 0 },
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
      if (reflection && mesh.visible) reflection.render(scene, camera, mesh.position.y, mesh);
    },
    dispose() {
      reflection?.dispose();
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
