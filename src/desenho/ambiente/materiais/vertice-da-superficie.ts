// A parte do sombreador que roda em cada ponta: posição, vento, cor da paleta e sombra gravada.
import { CAMADA } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { MANCHA } from '#configuracao/lodo/manchas';
import { VERTICE_DO_ULTRA } from '#desenho/ambiente/materiais/textura-ultra';
import {
  glsl,
  S,
  TIPO_DA_FOLHAGEM,
  TIPO_DA_PAREDE,
} from '#desenho/ambiente/materiais/trechos-do-sombreador';
import { DECLARAR_ABAS } from '#desenho/lodo/abas-do-escovao';

export const VERTICE = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
#include <clipping_planes_pars_vertex>
attribute float occlusion;
#ifdef USE_COLOR_ALPHA
attribute float kind, facade;
#endif
${VERTICE_DO_ULTRA}
#ifdef ABAS
${DECLARAR_ABAS}
#endif
uniform sampler2D uPalette, uGlow;
uniform vec3 uColor, uEmissive;
uniform float uTime;
varying vec3 vColor0, vGlow, vView, vW, vN;
varying float vOpen, vKind, vFacade;
#ifdef COATED
varying float vCoat;
#endif
#ifdef MANCHA
varying vec2 vNaMancha;
#endif
void main(){
  #ifdef MANCHA
  vNaMancha = position.xz / ${glsl(MANCHA.raioEmMetros)};
  #endif
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  vKind = floor((1. - uv.y) * 16.) * 16. + floor(uv.x * 16.);
  #ifdef USE_COLOR_ALPHA
  if (kind > .5) vKind = kind;
  vFacade = facade;
  #else
  vFacade = ${TIPO_DA_PAREDE} ? 1. : 0.;
  #endif
  vec4 world = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
  world = instanceMatrix * world;
  #endif
  world = modelMatrix * world;
  #ifdef ABAS
  world.xz = abrirAbas(world.xz);
  #endif
  #ifdef DETAIL_FULL
  if (${TIPO_DA_FOLHAGEM}) {
    float a = smoothstep(.8, 4., world.y);
    transformed += vec3(sin(uTime*${glsl(S.velocidadeDoGingado)}+world.x*.8+world.z*.6), sin(uTime*2.1+world.x*1.7)*.35,
      cos(uTime*1.1+world.z*.9)) * ${glsl(S.gingadoEmMetros)} * a;
  }
  #endif
  #include <project_vertex>
  #ifdef ABAS
  mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #endif
  // Folha colada no olho taparia a tela: vai para além do fim da vista. Aqui, e não com descarte
  // no outro sombreador: ele faria a placa pintar também tudo que está escondido.
  #ifndef HELD
  if (${TIPO_DA_FOLHAGEM} && distance(world.xyz, cameraPosition) < ${glsl(S.folhaEscondeEmMetros)}) gl_Position.z = 2. * gl_Position.w;
  #endif
  #include <clipping_planes_vertex>
  #include <worldpos_vertex>
  #if defined(ABAS) && defined(USE_SHADOWMAP)
  worldPosition = world;
  #endif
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
  #ifdef COM_DETALHE
  vDetail = _detalhe;
  #endif
  vGlow = uEmissive * textureLod(uGlow, uv, 0.).rgb;
  float open = 1. - occlusion;
  vOpen = mix(open * open, open, ${glsl(S.maciezDaOclusao)});
  vView = transformedNormal;
}`;
