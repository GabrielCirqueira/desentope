import {
  type Material,
  MeshLambertMaterial,
  type MeshStandardMaterial,
  Vector3,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { LOOK } from '../config/look';

/** Números da paleta que o detalhe usa (art/palette.json). */
const KIND = {
  floorFirst: 0,
  floorLast: 5,
  stoneFirst: 55,
  stoneLast: 56,
  window: 53,
  foliageFirst: 27,
  foliageLast: 30,
  wallFirst: 78,
  wallLast: 80,
} as const;

/** Quanto do detalhe o nível usa: a Mínima só fica com as placas do piso e as janelas. */
export type SurfaceDetail = 'basic' | 'full';

export interface Surface {
  material: Material;
  /** Segundos para o vento e altura da água para o molhado. */
  update(frameSeconds: number, waterMeters: number, sunDirection: Vector3): void;
}

const glsl = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : `${value}`);

const NOISE = /* glsl */ `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float joint(vec2 p,float w){vec2 g=abs(fract(p-.5)-.5)/max(fwidth(p),1e-4);return 1.-smoothstep(w,w+1.,min(g.x,g.y));}
`;

const S = LOOK.surface;

const VERTEX_SWAY = /* glsl */ `
if (vKind > ${glsl(KIND.foliageFirst - 0.5)} && vKind < ${glsl(KIND.foliageLast + 0.5)}) {
  float a = smoothstep(.8, 4., vW.y);
  transformed += vec3(sin(uTime*${glsl(S.swaySpeed)}+vW.x*.8+vW.z*.6), sin(uTime*2.1+vW.x*1.7)*.35,
    cos(uTime*1.1+vW.z*.9)) * ${glsl(S.swayMeters)} * a + sin(uTime*5.+vW.x*9.+vW.y*7.) * .006 * a;
}`;

const PLATES = /* glsl */ `
if ((gKind < ${glsl(KIND.floorLast + 0.5)} || gKind == ${glsl(KIND.stoneFirst)} || gKind == ${glsl(KIND.stoneLast)}) && up > .5) {
  vec2 q = vW.xz / ${glsl(S.tileMeters)};
  q.x += mod(floor(q.y), 2.) * .5;
  float fade = 1. - smoothstep(${glsl(S.detailFadeStartMeters)}, ${glsl(S.detailFadeEndMeters)}, distance(cameraPosition, vW));
  diffuseColor.rgb *= 1. + (h21(floor(q)) - .5) * .2 * mix(.35, 1., fade);
  diffuseColor.rgb *= 1. - joint(q, .6) * .3 * fade;
  FULL_FLOOR
}`;

const FULL_FLOOR = /* glsl */ `
  diffuseColor.rgb *= .86 + .26 * fbm(vW.xz * .55);
  diffuseColor.rgb *= 1. + (vn(vW.xz * 38.) - .5) * .1 * fade;`;

const WALL = /* glsl */ `
if (gKind > ${glsl(KIND.wallFirst - 0.5)} && gKind < ${glsl(KIND.wallLast + 0.5)}) {
  diffuseColor.rgb *= .88 + .24 * fbm(wall * 1.1);
  diffuseColor.rgb *= 1. - .16 * smoothstep(.45, .75, vn(vec2(wall.x * 3., wall.y * .25))) * smoothstep(3., 9., vW.y);
  diffuseColor.rgb *= 1. + (h21(floor(vW.xz / 12. + .5) + 3.) - .5) * .14;
}`;

const WINDOW = /* glsl */ `
if (gKind == ${glsl(KIND.window)}) {
  float r = h21(floor(wall * vec2(1., .75)) + floor(vW.xz * .05));
  diffuseColor.rgb = mix(vec3(.05, .09, .13), vec3(.16, .26, .33), r);
  if (r > .8) diffuseColor.rgb = vec3(.62, .56, .46) * (.8 + .2 * step(.5, fract(wall.x * 7.)));
  if (r < .125) gGlow = vec3(1., .72, .36) * .55;
}`;

const FOLIAGE = /* glsl */ `
if (gKind > ${glsl(KIND.foliageFirst - 0.5)} && gKind < ${glsl(KIND.foliageLast + 0.5)}) {
  float t = pow(max(dot(normalize(vW - cameraPosition), uSun), 0.), 3.);
  diffuseColor.rgb *= .85 + .3 * vn(vW.xz * 3. + vW.y * 2.);
  gGlow += diffuseColor.rgb * (t * .7 + .06);
}`;

function fragmentDetail(detail: SurfaceDetail): string {
  const plates = PLATES.replace('FULL_FLOOR', detail === 'full' ? FULL_FLOOR : '');
  const full = detail === 'full' ? `${WALL}${FOLIAGE}` : '';
  return /* glsl */ `
    gKind = floor((1. - vMapUv.y) * 16.) * 16. + floor(vMapUv.x * 16.);
    gGlow = vec3(0.);
    float up = smoothstep(.7, .95, vN.y);
    vec2 wall = abs(vN.x) > abs(vN.z) ? vW.zy : vW.xy;
    ${plates}${WINDOW}${full}
    float wet = ${detail === 'full' ? `1. - smoothstep(0., ${glsl(S.wetHeightMeters)}, vW.y - uWater + (vn(vW.xz * 3.) - .5) * .06)` : '0.'};
    diffuseColor.rgb *= mix(1., ${glsl(S.wetDarken)}, wet);`;
}

function patch(
  shader: WebGLProgramParametersWithUniforms,
  detail: SurfaceDetail,
  uniforms: Uniforms,
) {
  Object.assign(shader.uniforms, uniforms);
  const full = detail === 'full';
  shader.vertexShader = shader.vertexShader
    .replace(
      '#include <common>',
      '#include <common>\nvarying vec3 vW;varying vec3 vN;varying float vKind;uniform float uTime;',
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vec4 ww = vec4(transformed, 1.);
      vec3 nn = objectNormal;
      #ifdef USE_INSTANCING
      ww = instanceMatrix * ww; nn = mat3(instanceMatrix) * nn;
      #endif
      vW = (modelMatrix * ww).xyz; vN = normalize(mat3(modelMatrix) * nn);
      vKind = floor((1. - uv.y) * 16.) * 16. + floor(uv.x * 16.);
      ${full ? VERTEX_SWAY : ''}`,
    );
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>\nvarying vec3 vW;varying vec3 vN;varying float vKind;uniform float uWater;uniform vec3 uSun;
      float gKind;vec3 gGlow;${NOISE}`,
    )
    .replace('#include <color_fragment>', `#include <color_fragment>\n${fragmentDetail(detail)}`)
    .replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gGlow;',
    );
}

interface Uniforms {
  uTime: { value: number };
  uWater: { value: number };
  uSun: { value: Vector3 };
}

/** Um material só para o mundo todo: o detalhe nasce do número da cor, sem textura nova. */
export function createSurface(source: MeshStandardMaterial, detail: SurfaceDetail): Surface {
  // A Mínima fica no material simples: o realista custa bem mais por pixel sem placa.
  const material = detail === 'full' ? source.clone() : lambert(source);
  const uniforms: Uniforms = {
    uTime: { value: 0 },
    uWater: { value: 0 },
    uSun: { value: new Vector3(0, 1, 0) },
  };
  material.onBeforeCompile = (shader) => patch(shader, detail, uniforms);
  material.customProgramCacheKey = () => `surface-${detail}`;
  if ('envMapIntensity' in material) material.envMapIntensity = LOOK.environmentIntensity;
  return {
    material,
    update(frameSeconds, waterMeters, sunDirection) {
      uniforms.uTime.value += frameSeconds;
      uniforms.uWater.value = waterMeters;
      uniforms.uSun.value.copy(sunDirection);
    },
  };
}

function lambert(source: MeshStandardMaterial): MeshLambertMaterial {
  const { name, color, map, emissive, emissiveMap, emissiveIntensity } = source;
  const { side, transparent, opacity, vertexColors, flatShading } = source;
  return new MeshLambertMaterial({
    ...{ name, color, map, emissive, emissiveMap, emissiveIntensity },
    ...{ side, transparent, opacity, vertexColors, flatShading },
  });
}
