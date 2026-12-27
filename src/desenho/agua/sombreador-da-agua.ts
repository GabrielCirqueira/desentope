// O sombreador da água: ondas, espuma e reflexo.
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { NEBLINA_ENTAO_TOM } from '#desenho/ambiente/materiais/tom-de-cor';
import { FRAGMENTO_DO_REDEMOINHO, VERTICE_DO_REDEMOINHO } from '#desenho/efeitos/redemoinho';
import { GLSL_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { LEITURA_DO_TERRENO } from '#desenho/lodo/lama/sombreador-do-manto';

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
${LEITURA_DO_TERRENO}
void main() {
  // Embaixo da lama inteira ninguém vê a água: não gasta nada com ela.
  vec4 lama = lamaEm(vWorld.xz);
  if (lama.r > .8 && morroDaLama(vWorld.xz) > .95) discard;
  // Duas ondinhas da imagem de detalhe, andando em direções diferentes.
  vec2 a = texture2D(uDetail, vWorld.xz * ${g(W.escalaDaOndulacao * 0.19)} + uTime * vec2(.008, .005)).ba;
  vec2 b = texture2D(uDetail, vWorld.zx * ${g(W.escalaDaOndulacao * 0.31)} - uTime * vec2(.006, .01)).ab;
  float dist = distance(cameraPosition, vWorld), k = 1. / (1. + dist * .07);
  vec2 q = (a + b - 1.) * k;
  vec3 n = normalize(vec3(q.x * .24, 1., q.y * .24));
  vec3 v = normalize(cameraPosition - vWorld);
  // Olhando para baixo se vê o piso; o espelho só cresce perto do horizonte.
  float fresnel = min(.02 + .98 * pow(1. - max(dot(n, v), 0.), 4.2),
    mix(${g(W.reflexoAoLonge)}, ${g(W.reflexoParaBaixo)}, smoothstep(${g(W.horizonte.de)}, ${g(W.horizonte.ate)}, v.y)));
  vec3 r = reflect(-v, n);
  vec3 skyOnly = mix(uSkyHorizon, uSkyTop, smoothstep(0., .6, r.y));
  vec2 uv = vReflect.xy / vReflect.w + q * ${g(W.forcaDaOndulacao)};
  vec3 mirror = mix(skyOnly, texture2D(uReflection, uv, mix(${g(W.borrado.perto)}, ${g(W.borrado.longe)}, smoothstep(3., ${g(W.longeEmMetros.de)}, dist))).rgb, uReflectOn);
  vec3 body = mix(uColor * ${g(W.fatorRaso)}, uColor * ${g(W.fatorFundo)}, smoothstep(.05, .9, 1. - v.y));
  float patches = texture2D(uDetail, vWorld.xz * .09).g;
  body *= .82 + .3 * patches;
  float glint = pow(max(dot(r, uSun), 0.), 220.);
  float funda = smoothstep(${g(W.fundaEmMetros.de)}, ${g(W.fundaEmMetros.ate)}, uHeight - terrenoEm(vWorld.xz));
  float longe = smoothstep(${g(W.longeEmMetros.de)}, ${g(W.longeEmMetros.ate)}, dist);
  float cobre = mix(mix(${g(W.coberturaRasa)}, ${g(W.coberturaAoLonge)}, longe), ${g(W.coberturaFunda)}, funda) * (1. - fresnel);
  float alpha = max(cobre + fresnel, .001);
  vec3 color = (body * .62 * cobre + mirror * fresnel) / alpha;
  color = mix(color, vec3(1., .86, .62) * 5., glint);
  alpha = max(alpha, glint);
  float edge = min(uHalf.x - abs(vWorld.x - uCenter.x), uHalf.y - abs(vWorld.z - uCenter.y));
  float foam = smoothstep(${g(W.espumaEmMetros)}, 0., edge + (a.x - .5) * .14);
  color = mix(color, vec3(.86, .93, .92), foam * .5);
  alpha = max(alpha * uOpacity, foam * .7);
  // Até poucos centímetros vira poça: a água some em manchas, com a borda irregular.
  float puddle = uHeight < ${g(W.pocaEmMetros)}
    ? clamp(uHeight / ${g(W.pocaEmMetros)} * 1.6 + (patches - .6) * 1.6, 0., 1.) : 1.;
  color += whirlStripes(vWorld.xz, uTime);
  gl_FragColor = vec4(color, alpha * puddle);
  ${NEBLINA_ENTAO_TOM}
}`;
