// O programa da placa de vídeo que pinta as superfícies.
import { Color } from 'three';
import { CAMADA, OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { CENTROS_DA_AREA } from '#configuracao/lixo/espalhamento';
import { MOLHADO, SUBIDA_DA_GRAMA } from '#configuracao/lixo/sensacao-da-puxada';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import { NEBLINA_ENTAO_TOM } from '#desenho/ambiente/materiais/tom-de-cor';
import { GLSL_DO_LODO } from '#desenho/lodo/lodo';

// O desenho leve: o que dá para calcular por vértice fica no vértice, e o pixel só junta a sombra
// do sol, a cor e o detalhe (art/prototipos/leve/src/fast.js).

/** Números da paleta que o detalhe usa (art/geradores/comum/palette.json). */
const TIPO = {
  ultimoChao: 5,
  primeiraPedra: 55,
  ultimaPedra: 56,
  janela: 53,
  primeiraFolhagem: 27,
  ultimaFolhagem: 30,
  primeiraParede: 78,
  ultimaParede: 80,
} as const;

const glsl = (valor: number): string => (Number.isInteger(valor) ? valor.toFixed(1) : `${valor}`);

const S = OLHAR.superficie;

const entre = (primeiro: number, ultimo: number): string =>
  `(vKind > ${glsl(primeiro - 0.5)} && vKind < ${glsl(ultimo + 0.5)})`;

const AREA_EM = CENTROS_DA_AREA.map(([x, z]) => `vec2(${x}., ${z}.)`).join(', ');
/** Uma cor de config escrita no shader, já no espaço de cor em que ele calcula. */
const vetorDe = (hex: number): string => {
  const { r, g, b } = new Color(hex);
  return `vec3(${glsl(r)}, ${glsl(g)}, ${glsl(b)})`;
};

const TIPO_DA_FOLHAGEM = entre(TIPO.primeiraFolhagem, TIPO.ultimaFolhagem);

export const VERTICE = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
#include <clipping_planes_pars_vertex>
attribute float occlusion;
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

const CHAO = /* glsl */ `
if ((vKind < ${glsl(TIPO.ultimoChao + 0.5)} || ${entre(TIPO.primeiraPedra, TIPO.ultimaPedra)}) && n.y > .7) {
  vec4 plate = texture2D(uDetail, vW.xz * .25);
  float big = texture2D(uDetail, vW.xz * .043).g;
  color *= plate.r * 1.25 * (.72 + .56 * big);
  if (vW.y < ${glsl(S.chaoMaximoEmMetros)}) ambient *= texture2D(uFloor, (vW.xz - uFloorArea.xy) / uFloorArea.z).r;
}`;

const JANELA = /* glsl */ `
if (vKind > ${glsl(TIPO.janela - 0.5)} && vKind < ${glsl(TIPO.janela + 0.5)}) {
  float r = h21(floor(wall * vec2(1., .75)) + floor(vW.xz * .05));
  color = mix(vec3(.05, .09, .13), vec3(.16, .26, .33), r);
  if (r > .8) color = vec3(.62, .56, .46) * (.8 + .2 * step(.5, fract(wall.x * 7.)));
  if (r < .125) glow += vec3(1., .72, .36) * .55;
}`;

const PAREDE_E_FOLHAS = /* glsl */ `
if (${entre(TIPO.primeiraParede, TIPO.ultimaParede)}) {
  color *= .74 + .52 * texture2D(uDetail, wall * .09).g;
  color *= 1. - .14 * smoothstep(.5, .75, texture2D(uDetail, vec2(wall.x * .18, wall.y * .012)).g) * smoothstep(3., 9., vW.y);
  color *= 1. + (h21(floor(vW.xz / 12. + .5) + 3.) - .5) * .14;
}
if (${TIPO_DA_FOLHAGEM}) {
  // Copa de área ainda suja fica seca; a área pronta devolve o verde.
  if (vW.y > 1.2) {
    float alive = 0.;
    float nearest = 1e9;
    for (int i = 0; i < 8; i++) {
      float d = distance(vW.xz, AREA_AT[i]);
      if (d < nearest) { nearest = d; alive = uAlive[i]; }
    }
    float grey = dot(color, vec3(.3, .6, .1));
    color = mix(grey * vec3(1.35, 1., .55), color, alive);
  }
  float t = pow(max(dot(normalize(vW - cameraPosition), uSun), 0.), 3.);
  color *= .85 + .3 * texture2D(uDetail, vW.xz * .18 + vW.y * .12).g;
  glow += color * (t * .7 + .06);
}`;

/** Tudo até 2 m de altura lê o lodo pela posição no chão; o que é lixo (instanciado), não. */
const COBERTURA_DO_LODO = `
bool up = n.y > .7;
float streak = .5;
if (!up) {
  streak = texture2D(uDetail, wall * vec2(.11, .02)).g;
  if (${entre(TIPO.primeiraParede, TIPO.ultimaParede)}) {
    float grime = uGrime * clamp(streak * 1.6 - .05, 0., 1.) * .8;
    color = mix(color, dot(color, vec3(.3, .6, .1)) * vec3(.52, .43, .3), grime);
    ambient *= 1. - .2 * uGrime;
  }
}
// Recém-limpo: mais escuro e com brilho de água, até secar. A grama ainda levanta depois.
if (up && vW.y > -.05 && vW.y < .6) {
  float age = wetAt(vW.xz);
  // A grama é o que é bem mais verde que o resto.
  if (age > .01 && uGrass > .5 && vColor0.g > vColor0.r * 1.15 && vColor0.g > vColor0.b * 1.15) {
    float wave = sin((uTime * ${glsl(SUBIDA_DA_GRAMA.gingadoEmHertz)} + (vW.x + vW.z) * ${glsl(SUBIDA_DA_GRAMA.ondasPorMetro)}) * 6.2832);
    color = mix(color, GRASS_YELLOW, age) * (1. + wave * ${glsl(SUBIDA_DA_GRAMA.parteDoGingado)} * age);
  }
  float fresh = max(0., (age - ${glsl(1 - MOLHADO.brilhoEmSegundos / MOLHADO.secoEmSegundos)}) / ${glsl(MOLHADO.brilhoEmSegundos / MOLHADO.secoEmSegundos)});
  if (fresh > .01) {
    vec3 eye = normalize(cameraPosition - vW);
    float glint = pow(max(dot(reflect(-eye, n), uSun), 0.), 20.);
    color *= 1. - .22 * fresh;
    glow += vec3(.5, .63, .78) * fresh * (.07 + .2 * pow(1. - abs(eye.y), 3.) + .5 * glint);
  }
}
// Abaixo do chão só está a ferramenta na mão, desenhada em volta da câmera.
if (vW.y > -.05 && vW.y < 2.6) {
  float height = 1. - smoothstep(.85, 2.3, vW.y + (streak - .5) * 1.7);
  if (height > 0.) {
    float q = sludgeAt(vW.xz + n.xz * .25) * height;
    color = mix(color, sludgeColor(), up ? q : q * .94);
    ambient *= 1. - .12 * q;
  }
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
  ambient = mix(hemi.groundColor, hemi.skyColor, .5 * dot(normal, hemi.direction) + .5) * (vOpen * ${glsl(S.escalaDoAmbiente)});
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
    if (receiveShadow && all(greaterThan(spot, vec3(0.))) && all(lessThan(spot, vec3(1.))))
      shade = texture(directionalShadowMap[0], spot);
    #endif
    sun = directionalLights[0].color * (facing * shade * ${glsl(S.escalaDoSol)});
  }
  #endif
  gl_FragColor = vec4(color * (ambient + sun) * RECIPROCAL_PI + glow, 1.);
  ${NEBLINA_ENTAO_TOM}
}`;
