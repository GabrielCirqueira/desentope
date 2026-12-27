// O programa da placa de vídeo que pinta as superfícies.

import { LUZ_REALISTA } from '#configuracao/ambiente/luz-realista';
import { CAMADA } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { CENTROS_DA_AREA } from '#configuracao/lixo/espalhamento';
import { SUBIDA_DA_GRAMA } from '#configuracao/lixo/sensacao-da-puxada';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import {
  DE_FRENTE,
  FUNCOES_DO_ESTILO,
  SOMBRA_RECORTADA,
  VIVACIDADE,
} from '#desenho/ambiente/materiais/luz-em-faixas';
import {
  BRILHO,
  BRILHO_DA_LAMA,
  FUNCOES_REALISTAS,
  RELEVO,
  SOMBRA_MACIA,
} from '#desenho/ambiente/materiais/superficie-realista';
import { COR_DO_ULTRA, FUNCOES_DO_ULTRA } from '#desenho/ambiente/materiais/textura-ultra';
import { NEBLINA_ENTAO_TOM } from '#desenho/ambiente/materiais/tom-de-cor';
import {
  CHAO,
  COBERTURA_DO_LODO,
  glsl,
  JANELA,
  PAREDE_E_FOLHAS,
  S,
  vetorDe,
} from '#desenho/ambiente/materiais/trechos-do-sombreador';
import { GLSL_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { COR_DA_MANCHA } from '#desenho/lodo/manchas/mancha';
import { GLSL_DOS_RESTOS } from '#desenho/lodo/regioes/lama-com-restos';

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
${GLSL_DOS_RESTOS}
varying vec3 vColor0, vGlow, vView, vW, vN;
varying float vOpen, vKind, vFacade;
#ifdef COATED
varying float vCoat;
#endif
#ifdef MANCHA
varying vec2 vNaMancha;
#endif
${ESCALAS}
${FUNCOES_REALISTAS}
${FUNCOES_DO_ESTILO}
${FUNCOES_DO_ULTRA}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  // Só a barraca em montagem tem plano de corte.
  #include <clipping_planes_fragment>
  float face = gl_FrontFacing ? 1. : -1.;
  vec3 n = vN * face;
  vec3 color = vColor0, glow = vGlow;
  float mudQ = 0., mudTone = 0.;
  ${COR_DO_ULTRA}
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
  color *= max(uDestaque, 1. + ${glsl(CAMADA.brilhoLavado)} * washed);
  color = mix(color, corDaCamada(), min(uCapaMaxima, coat * mix(${glsl(CAMADA.parteDoLado)}, ${glsl(CAMADA.parteDoTopo)}, clamp(n.y, 0., 1.)) * (.6 + .8 * drip)));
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
  wet *= 1. - mudQ;
  color *= mix(1., n.y > .7 ? ${glsl(S.escurecerPisoMolhado)} : ${glsl(S.escurecerMolhado)}, wet);
  // A marca na mureta mostra até onde a água chegava antes dos ralos.
  if (abs(n.y) < .5 && vW.y > uWater && vW.y < ${glsl(BASE_DA_PRACA.aguaEmMetros)}) {
    color *= mix(.82, .6, step(${glsl(BASE_DA_PRACA.aguaEmMetros)} - .035, vW.y));
  }
  #endif
  ${COR_DA_MANCHA}
  ${VIVACIDADE}
  ${RELEVO}
  ${BRILHO_DA_LAMA}
  vec3 sun = vec3(0.);
  #if NUM_DIR_LIGHTS > 0
  ${DE_FRENTE}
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
      ${SOMBRA_RECORTADA}
    }
    #endif
    sun = directionalLights[0].color * (lit * shade * SUN_SCALE);
  }
  #endif
  #if defined(MANCHA) && defined(USE_COLOR_ALPHA)
  rough = MANCHA == 1 ? .16 : .9;
  #endif
  ${BRILHO}
  gl_FragColor = vec4(color * (ambient + sun) * RECIPROCAL_PI + glow, 1.);
  ${NEBLINA_ENTAO_TOM}
}`;
