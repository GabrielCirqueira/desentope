// O sombreador da água: ondas, espuma e reflexo.
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { NEBLINA_ENTAO_TOM } from '#desenho/ambiente/materiais/tom-de-cor';
import { FRAGMENTO_DO_REDEMOINHO, VERTICE_DO_REDEMOINHO } from '#desenho/efeitos/redemoinho';
import { GLSL_DO_LODO } from '#desenho/lodo/lodo';

export const W = OLHAR.water;

const g = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : `${n}`);

export const VERTICE = /* glsl */ `
#include <fog_pars_vertex>
uniform mat4 uReflectMatrix;
varying vec3 vWorld;
varying vec4 vReflect;
${VERTICE_DO_REDEMOINHO}
void main() {
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  vWorld.y -= whirlDip(vWorld.xz);
  vReflect = uReflectMatrix * vec4(vWorld, 1.0);
  vec4 mvPosition = viewMatrix * vec4(vWorld, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

export const FRAGMENTO = /* glsl */ `
#include <fog_pars_fragment>
uniform sampler2D uReflection, uDetail;
uniform float uReflectOn, uOpacity, uTime, uHeight;
uniform vec3 uColor, uSun, uSkyTop, uSkyHorizon;
uniform vec2 uCenter, uHalf;
varying vec3 vWorld;
varying vec4 vReflect;
${FRAGMENTO_DO_REDEMOINHO}
${GLSL_DO_LODO}
void main() {
  // Duas ondinhas da imagem de detalhe, andando em direções diferentes.
  vec2 a = texture2D(uDetail, vWorld.xz * ${g(W.escalaDaOndulacao * 0.19)} + uTime * vec2(.008, .005)).ba;
  vec2 b = texture2D(uDetail, vWorld.zx * ${g(W.escalaDaOndulacao * 0.31)} - uTime * vec2(.006, .01)).ab;
  float dist = distance(cameraPosition, vWorld), k = 1. / (1. + dist * .07);
  vec2 q = (a + b - 1.) * k;
  vec3 n = normalize(vec3(q.x * .24, 1., q.y * .24));
  vec3 v = normalize(cameraPosition - vWorld);
  float fresnel = .03 + .97 * pow(1. - max(dot(n, v), 0.), 4.2);
  vec3 r = reflect(-v, n);
  vec3 skyOnly = mix(uSkyHorizon, uSkyTop, smoothstep(0., .6, r.y));
  vec2 uv = vReflect.xy / vReflect.w + q * ${g(W.forcaDaOndulacao)};
  vec3 mirror = mix(skyOnly, texture2D(uReflection, uv).rgb, uReflectOn);
  vec3 body = mix(uColor * ${g(W.fatorRaso)}, uColor * ${g(W.fatorFundo)}, smoothstep(.05, .9, 1. - v.y));
  float patches = texture2D(uDetail, vWorld.xz * .09).g;
  body *= .82 + .3 * patches;
  float glint = pow(max(dot(r, uSun), 0.), 220.);
  vec3 color = mix(body * .62, mirror, clamp(fresnel * 1.05, 0., .9)) + vec3(1., .86, .62) * glint * 5.;
  float edge = min(uHalf.x - abs(vWorld.x - uCenter.x), uHalf.y - abs(vWorld.z - uCenter.y));
  float foam = smoothstep(${g(W.espumaEmMetros)}, 0., edge + (a.x - .5) * .14);
  color = mix(color, vec3(.86, .93, .92), foam * .5);
  float alpha = max(mix(uOpacity * .72, .97, clamp(fresnel * 1.6, 0., 1.)), foam * .7);
  // Até poucos centímetros vira poça: a água some em manchas, com a borda irregular.
  float puddle = uHeight < ${g(W.pocaEmMetros)}
    ? clamp(uHeight / ${g(W.pocaEmMetros)} * 1.6 + (patches - .6) * 1.6, 0., 1.) : 1.;
  color += whirlStripes(vWorld.xz, uTime);
  // Na parte alagada o lodo é uma nata na superfície, com uma linha de espuma na borda.
  float sludge = sludgeAt(vWorld.xz + q * .12);
  if (sludge > 0.) {
    vec3 scum = sludgeColor() * vec3(.62, .72, .5) * (.9 + .5 * max(n.y, 0.)) + mirror * fresnel * .18;
    color = mix(color, scum, sludge);
    color = mix(color, vec3(.6, .58, .48), smoothstep(0., .2, sludge) * (1. - smoothstep(.3, .5, sludge)) * .55);
    alpha = mix(alpha, 1., sludge);
  }
  gl_FragColor = vec4(color, alpha * puddle);
  ${NEBLINA_ENTAO_TOM}
}`;
