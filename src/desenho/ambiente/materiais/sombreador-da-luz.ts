// O programa da placa de vídeo que pinta as superfícies.

import { LUZ_REALISTA } from '#configuracao/ambiente/luz-realista';
import { CAMADA } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { CENTROS_DA_AREA } from '#configuracao/lixo/espalhamento';
import { SUBIDA_DA_GRAMA } from '#configuracao/lixo/sensacao-da-puxada';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import {
  BRILHO,
  FUNCOES_REALISTAS,
  RELEVO,
  SOMBRA_MACIA,
} from '#desenho/ambiente/materiais/superficie-realista';
import { NEBLINA_ENTAO_TOM } from '#desenho/ambiente/materiais/tom-de-cor';
import {
  CHAO,
  COBERTURA_DO_LODO,
  glsl,
  JANELA,
  PAREDE_E_FOLHAS,
  S,
  TIPO_DA_FOLHAGEM,
  vetorDe,
} from '#desenho/ambiente/materiais/trechos-do-sombreador';
import { GLSL_DO_LODO } from '#desenho/lodo/lodo';

/** O detalhado tem a divisão dele entre luz geral e sol. */
const ESCALAS = `
#ifdef USE_COLOR_ALPHA
#define AMBIENT_SCALE ${glsl(LUZ_REALISTA.escalaDoAmbiente)}
#define SUN_SCALE ${glsl(LUZ_REALISTA.escalaDoSol)}
#else
#define AMBIENT_SCALE ${glsl(S.escalaDoAmbiente)}
#define SUN_SCALE ${glsl(S.escalaDoSol)}
#endif`;

const AREA_EM = CENTROS_DA_AREA.map(([x, z]) => `vec2(${x}., ${z}.)`).join(', ');

export const VERTICE = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
#include <clipping_planes_pars_vertex>
attribute float occlusion;
#ifdef USE_COLOR_ALPHA
attribute float kind;
#endif
uniform sampler2D uPalette, uGlow;
uniform vec3 uColor, uEmissive;
uniform float uTime;
varying vec3 vColor0, vGlow, vView, vW, vN;
varying float vOpen, vKind;
#ifdef COATED
varying float vCoat;
#endif
void main(){
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  vKind = floor((1. - uv.y) * 16.) * 16. + floor(uv.x * 16.);
  #ifdef USE_COLOR_ALPHA
  if (kind > .5) vKind = kind;
  #endif
  vec4 world = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
  world = instanceMatrix * world;
  #endif
  world = modelMatrix * world;
  #ifdef DETAIL_FULL
  if (${TIPO_DA_FOLHAGEM}) {
    float a = smoothstep(.8, 4., world.y);
    transformed += vec3(sin(uTime*${glsl(S.velocidadeDoGingado)}+world.x*.8+world.z*.6), sin(uTime*2.1+world.x*1.7)*.35,
      cos(uTime*1.1+world.z*.9)) * ${glsl(S.gingadoEmMetros)} * a;
  }
  #endif
  #include <project_vertex>
  #include <clipping_planes_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  #include <fog_vertex>
  vW = world.xyz;
  vN = normalize((vec4(transformedNormal, 0.) * viewMatrix).xyz);
  vec3 base = uColor * textureLod(uPalette, uv, 0.).rgb;
  // Nos modelos detalhados a cor da ponta traz sombra de canto e desgaste.
  #ifdef USE_COLOR_ALPHA
  base *= color.rgb;
  #endif
  #ifdef COATED
  // No monte, a cor da instância leva o realce (r) e até que altura há lama (g, metade em metros).
  base *= instanceColor.r;
  vCoat = instanceColor.g * ${glsl(CAMADA.cheioEmMetros)} - (world.y - instanceMatrix[3].y);
  #elif defined(USE_INSTANCING_COLOR)
  base *= instanceColor;
  #endif
  vColor0 = base;
  vGlow = uEmissive * textureLod(uGlow, uv, 0.).rgb;
  float open = 1. - occlusion;
  vOpen = mix(open * open, open, ${glsl(S.maciezDaOclusao)});
  vView = transformedNormal;
}`;

export const FRAGMENTO = /* glsl */ `
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <clipping_planes_pars_fragment>
uniform sampler2D uDetail, uFloor;
uniform vec4 uFloorArea;
uniform float uWater, uGrime, uGrass, uTime;
const vec3 GRASS_YELLOW = ${vetorDe(SUBIDA_DA_GRAMA.cor)};
uniform float uAlive[8];
const vec2 AREA_AT[8] = vec2[8](${AREA_EM});
uniform vec3 uSun;
${GLSL_DO_LODO}
varying vec3 vColor0, vGlow, vView, vW, vN;
varying float vOpen, vKind;
#ifdef COATED
varying float vCoat;
#endif
${ESCALAS}
${FUNCOES_REALISTAS}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  // Só a barraca em montagem tem plano de corte.
  #include <clipping_planes_fragment>
  float face = gl_FrontFacing ? 1. : -1.;
  vec3 n = vN * face;
  vec3 color = vColor0, glow = vGlow;
  vec3 normal = vView * face;
  vec3 ambient = vec3(0.);
  #if NUM_HEMI_LIGHTS > 0
  HemisphereLight hemi = hemisphereLights[0];
  ambient = mix(hemi.groundColor, hemi.skyColor, .5 * dot(normal, hemi.direction) + .5) * (vOpen * AMBIENT_SCALE);
  #endif
  vec2 wall = abs(n.x) > abs(n.z) ? vW.zy : vW.xy;
  #ifdef COATED
  // A lama escorre em faixas; a mangueira a tira de cima para baixo.
  float washed = 1. - smoothstep(-.05, .06, vCoat);
  float drip = texture2D(uDetail, wall * vec2(.35, .08)).g;
  float coat = smoothstep(-.05, .06, vCoat + (drip - .5) * .3);
  color *= 1. + ${glsl(CAMADA.brilhoLavado)} * washed;
  color = mix(color, sludgeColor(), coat * mix(${glsl(CAMADA.parteDoLado)}, ${glsl(CAMADA.parteDoTopo)}, clamp(n.y, 0., 1.)) * (.6 + .8 * drip));
  #endif
  // O que está na mão não é cenário: não leva lodo nem os detalhes de parede e piso.
  #if !defined(USE_INSTANCING) && !defined(HELD)
  ${CHAO}
  ${JANELA}
  #ifdef DETAIL_FULL
  ${PAREDE_E_FOLHAS}
  #endif
  ${COBERTURA_DO_LODO}
  #endif
  #ifdef DETAIL_FULL
  float wet = 1. - smoothstep(0., ${glsl(S.alturaMolhadaEmMetros)}, vW.y - uWater + (texture2D(uDetail, vW.xz * .2).b - .5) * .06);
  #ifdef COATED
  wet *= 1. - washed;
  #endif
  color *= mix(1., ${glsl(S.escurecerMolhado)}, wet);
  // A marca na mureta mostra até onde a água chegava antes dos ralos.
  if (abs(n.y) < .5 && vW.y > uWater && vW.y < ${glsl(BASE_DA_PRACA.aguaEmMetros)}) {
    color *= mix(.82, .6, step(${glsl(BASE_DA_PRACA.aguaEmMetros)} - .035, vW.y));
  }
  #endif
  ${RELEVO}
  vec3 sun = vec3(0.);
  #if NUM_DIR_LIGHTS > 0
  float facing = dot(normal, directionalLights[0].direction);
  if (facing > 0.) {
    float shade = 1.;
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow light = directionalLightShadows[0];
    // Uma leitura só: o filtro da própria placa já mistura os 4 vizinhos.
    vec3 spot = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w;
    spot.z += light.shadowBias;
    if (receiveShadow && all(greaterThan(spot, vec3(0.))) && all(lessThan(spot, vec3(1.)))) {
      #ifdef USE_COLOR_ALPHA
      ${SOMBRA_MACIA}
      #else
      shade = texture(directionalShadowMap[0], spot);
      #endif
    }
    #endif
    sun = directionalLights[0].color * (facing * shade * SUN_SCALE);
  }
  #endif
  ${BRILHO}
  gl_FragColor = vec4(color * (ambient + sun) * RECIPROCAL_PI + glow, 1.);
  ${NEBLINA_ENTAO_TOM}
}`;
