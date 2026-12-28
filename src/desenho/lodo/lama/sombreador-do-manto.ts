// O sombreador do manto de lama: levanta a malha pela máscara e pinta com a mesma luz do cenário.
import { LUZ_REALISTA } from '#configuracao/ambiente/luz-realista';
import { BARRANCO, LAMA, MANTO } from '#configuracao/lodo/aparencia-da-lama';
import { LODO } from '#configuracao/lodo/lodo';
import {
  DE_FRENTE,
  FUNCOES_DO_ESTILO,
  SOMBRA_RECORTADA,
} from '#desenho/ambiente/materiais/luz-em-faixas';
import {
  BRILHO,
  FUNCOES_REALISTAS,
  SOMBRA_MACIA,
} from '#desenho/ambiente/materiais/superficie-realista';
import { NEBLINA_ENTAO_TOM } from '#desenho/ambiente/materiais/tom-de-cor';
import { glsl, S } from '#desenho/ambiente/materiais/trechos-do-sombreador';
import { GLSL_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { GLSL_DOS_RESTOS } from '#desenho/lodo/regioes/lama-com-restos';

export const LEITURA_DO_TERRENO = /* glsl */ `
uniform sampler2D uTerreno;
uniform float uAguaDaLama;
uniform vec4 uLugarDaAgua;
bool naAgua(vec2 p) {
  vec2 q = abs(p - uLugarDaAgua.xy);
  return uAguaDaLama > -5. && q.x < uLugarDaAgua.z && q.y < uLugarDaAgua.w;
}
float terrenoEm(vec2 p) {
  return texture2D(uTerreno, (p - vec2(${glsl(LODO.xDaOrigem)}, ${glsl(LODO.zDaOrigem)})) / ${glsl(LODO.metros)}).r;
}`;

/** `position.y` vale 1 na malha larga, que cobre a região, e 2 na folha lisa do Leve. */
export const VERTICE = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
uniform sampler2D uDetail;
${GLSL_DO_LODO}
${LEITURA_DO_TERRENO}
varying vec3 vW;
varying float vFolha;
void main() {
  vec2 p = position.xz + modelMatrix[3].xz;
  vFolha = position.y;
  float y = uAguaDaLama + .004;
  if (vFolha < 1.5) {
    float chao = terrenoEm(p);
    float h = alturaDaLama(p, assadaEm(p));
    // A lama nasce sempre do piso. Na água o morro cresce até passar dela; na beirada volta ao chão.
    float funda = naAgua(p) ? max(0., uAguaDaLama - chao) : 0.;
    float afunda = ${glsl(MANTO.abaixoDoChaoEmMetros)} + .035 * (1. - smoothstep(0., .02, h));
    y = chao < -5. ? -9. : chao + funda * morroDaLama(p) + h - afunda;
  }
  vW = vec3(p.x, y, p.y);
  vec4 mvPosition = viewMatrix * vec4(vW, 1.);
  gl_Position = projectionMatrix * mvPosition;
  vec4 worldPosition = vec4(vW, 1.);
  vec3 transformedNormal = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
  #include <shadowmap_vertex>
  #include <fog_vertex>
}`;

/** A cor, a normal e a aspereza da lama no ponto. O brilho fino some com a distância. */
const LAMA_DO_PONTO = /* glsl */ `
vec4 m = lamaEm(vW.xz);
vec2 daFina = abs(vW.xz - uMeioDaFina);
// Onde a malha fina já desenha, a larga sai.
if (vFolha > .5 && max(daFina.x, daFina.y) < ${glsl(MANTO.metros / 2 - MANTO.sobraDaEmendaEmMetros)}) discard;
// A larga desce até entrar no piso: cortada antes, pela máscara, ela ficaria no ar.
if (vFolha > .5) {
  if (vW.y < terrenoEm(vW.xz)) discard;
} else if (m.r < .35 && m.g < .2) discard;
vec4 b = assadaEm(vW.xz);
float h = alturaDaLama(vW.xz, b);
float longe = smoothstep(${glsl(LAMA.brilhoAcabaEmMetros.de)}, ${glsl(LAMA.brilhoAcabaEmMetros.ate)}, distance(cameraPosition, vW));
if (vFolha < .5 && h < .004) discard;
const float passo = .05;
float fina = 1. - m.a;
float c = cobreDaLama(m.r) * ${glsl(LAMA.grossura)} * fina;
vec3 n = normalize(vec3(
  (h - alturaDaLama(vW.xz + vec2(passo, 0.), b)) / passo - c * b.g, 1.,
  (h - alturaDaLama(vW.xz + vec2(0., passo), b)) / passo - c * b.b));
n = normalize(mix(n, vec3(0., 1., 0.), longe * .35));
float tom = tomDaLama(b.a, uCartoon);
vec3 color = comRestos(corDaLama(tom), vW.xz) * mix(.85, 1., smoothstep(.005, .055, h));
float rough = mix(mix(${glsl(LAMA.aspereza.fundo)}, ${glsl(LAMA.aspereza.alto)}, tom), .75, longe);`;

/** A luz da lama. `ponto` é o trecho que acha `n`, `tom`, `color`, `rough` e `longe`. */
export const criarFragmento = (declaracoes: string, ponto: string): string => /* glsl */ `
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform sampler2D uDetail, uFloor;
uniform vec4 uFloorArea;
uniform vec3 uSun;
varying vec3 vW;
${GLSL_DO_LODO}
${GLSL_DOS_RESTOS}
${declaracoes}
${FUNCOES_REALISTAS}
${FUNCOES_DO_ESTILO}
void main() {
  const float vOpen = 1.;
  ${ponto}
  vec3 normal = normalize((viewMatrix * vec4(n, 0.)).xyz), glow = vec3(0.), sun = vec3(0.);
  vec3 eyeDir = normalize(cameraPosition - vW);
  vec3 ambient = mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, .5 * dot(normal, hemisphereLights[0].direction) + .5) * ${glsl(LUZ_REALISTA.escalaDoAmbiente)};
  ambient *= luzDaSombra(uCartoon);
  if (vW.y < ${glsl(S.chaoMaximoEmMetros)}) ambient *= texture2D(uFloor, (vW.xz - uFloorArea.xy) / uFloorArea.z).r;
  ${DE_FRENTE}
  if (facing > 0.) {
    float shade = 1.;
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    vec3 spot = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w;
    spot.z += directionalLightShadows[0].shadowBias;
    if (receiveShadow && all(greaterThan(spot, vec3(0.))) && all(lessThan(spot, vec3(1.)))) {
      ${SOMBRA_MACIA}
      ${SOMBRA_RECORTADA}
    }
    #endif
    sun = directionalLights[0].color * (lit * shade * ${glsl(LUZ_REALISTA.escalaDoSol)});
  }
  ${BRILHO}
  // O fundo molhado espelha o céu; o sol nele não passa de um reflexo claro.
  glow = min(glow, vec3(${glsl(LAMA.brilhoMaximo)})) + skyAt * (1. - tom) * (1. - uCartoon) * ${glsl(LAMA.reflexoDoCeu)};
  // O lado do barranco, de costas para o sol, não vira uma faixa preta.
  vec3 doAlto = hemisphereLights[0].skyColor * ${glsl(LUZ_REALISTA.escalaDoAmbiente)} * luzDaSombra(uCartoon)
    + directionalLights[0].color * max(dot((viewMatrix * vec4(0., 1., 0., 0.)).xyz, directionalLights[0].direction), 0.) * ${glsl(LUZ_REALISTA.escalaDoSol)};
  vec3 luz = max(ambient + sun, doAlto * ${glsl(BARRANCO.claridadeMinimaDoLado)});
  gl_FragColor = vec4(color * luz * RECIPROCAL_PI + glow, 1.);
  ${NEBLINA_ENTAO_TOM}
}`;

export const FRAGMENTO = criarFragmento(
  `varying float vFolha;\nuniform vec2 uMeioDaFina;\n${LEITURA_DO_TERRENO}`,
  LAMA_DO_PONTO,
);

/** No Leve não há brilho. `ponto` acha `color`, `n` e `cobre`. */
export const criarFragmentoLeve = (declaracoes: string, ponto: string): string => /* glsl */ `
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform sampler2D uDetail;
varying vec3 vW;
${GLSL_DO_LODO}
${GLSL_DOS_RESTOS}
${declaracoes}
${FUNCOES_DO_ESTILO}
void main() {
  ${ponto}
  vec3 normal = (viewMatrix * vec4(n, 0.)).xyz;
  vec3 ambient = mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, .5 * dot(normal, hemisphereLights[0].direction) + .5) * ${glsl(S.escalaDoAmbiente)};
  float shade = 1.;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  vec3 spot = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w;
  spot.z += directionalLightShadows[0].shadowBias;
  if (receiveShadow && all(greaterThan(spot, vec3(0.))) && all(lessThan(spot, vec3(1.)))) shade = texture(directionalShadowMap[0], spot);
  #endif
  ${DE_FRENTE}
  vec3 sun = directionalLights[0].color * (max(lit, 0.) * shade * ${glsl(S.escalaDoSol)});
  gl_FragColor = vec4(color * (ambient + sun) * RECIPROCAL_PI, cobre);
  ${NEBLINA_ENTAO_TOM}
}`;

/** No Leve o manto é uma folha lisa só onde há água: cor chapada, beirada macia e faixa escura. */
export const FRAGMENTO_LEVE = criarFragmentoLeve(
  `varying float vFolha;\n${LEITURA_DO_TERRENO}`,
  /* glsl */ `
  vec4 m = lamaEm(vW.xz);
  vec3 n = vec3(0., 1., 0.);
  float chao = terrenoEm(vW.xz), cobre = smoothstep(.25, .6, m.r);
  if (cobre < .01 || chao > uAguaDaLama - .005 || !naAgua(vW.xz)) discard;
  vec3 color = corDaLama(tomDaLama(assadaEm(vW.xz).a, uCartoon)) * mix(.4, 1., smoothstep(.45, .95, m.r));`,
);
