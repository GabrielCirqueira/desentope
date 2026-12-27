// O sombreador da onda e dos torrões: dá forma à lama empurrada e pinta com a luz do manto.
import { LAMA } from '#configuracao/lodo/aparencia-da-lama';
import { ROLO_DE_LODO as ROLO } from '#configuracao/lodo/sensacao-de-limpar';
import { glsl } from '#desenho/ambiente/materiais/trechos-do-sombreador';
import { GLSL_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { criarFragmento, criarFragmentoLeve } from '#desenho/lodo/lama/sombreador-do-manto';

const COMECO = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
uniform sampler2D uDetail;
${GLSL_DO_LODO}
varying vec3 vW, vN;
varying float vTom;`;

const FIM = /* glsl */ `
  vec4 worldPosition = vec4(vW, 1.);
  vec4 mvPosition = viewMatrix * worldPosition;
  gl_Position = projectionMatrix * mvPosition;
  vec3 transformedNormal = (viewMatrix * vec4(vN, 0.)).xyz;
  #include <shadowmap_vertex>
  #include <fog_vertex>`;

/** Uma folha enrolada: sai do pé da borracha, sobe, passa por cima e encosta no chão adiante. */
export const VERTICE_DA_ONDA = /* glsl */ `${COMECO}
uniform float uCheia, uGirado, uLargura;
vec3 onda(vec2 q) {
  float a = q.y * PI, x = q.x * 2. - 1.;
  float ponta = pow(max(0., 1. - x * x * x * x), .5);
  float n = assadaEm(vec2(q.x * uLargura * .75, (a + uGirado) * .2)).a;
  float k = assadaEm(vec2(q.x * uLargura * 1.5 + 7., (a + uGirado) * .38)).a;
  vTom = n * .65 + k * .35;
  float r = (${glsl(ROLO.raioMinimoEmMetros)} + ${glsl(ROLO.raioAMaisEmMetros)} * uCheia) * ponta * (.72 + .32 * n + .12 * k);
  return vec3(
    x * uLargura * .5 * (${glsl(ROLO.parteDaLargura)} + ${glsl(ROLO.variacaoDaLargura)} * n),
    sin(a) * r * ${glsl(ROLO.parteDaAltura)}, -(1. - cos(a)) * r * ${glsl(ROLO.parteParaFrente)});
}
void main() {
  vec3 p = onda(uv);
  vec3 aoLado = onda(uv + vec2(.008, 0.)) - p, emVolta = onda(uv + vec2(0., .04)) - p;
  onda(uv);
  vN = normalize(mat3(modelMatrix) * cross(emVolta, aoLado) + vec3(0., 1e-6, 0.));
  if (dot(vN, mat3(modelMatrix) * vec3(0., sin(uv.y * PI), cos(uv.y * PI))) < 0.) vN = -vN;
  vW = (modelMatrix * vec4(p, 1.)).xyz;
  ${FIM}
}`;

export const VERTICE_DO_TORRAO = /* glsl */ `${COMECO}
void main() {
  vW = (instanceMatrix * vec4(position, 1.)).xyz;
  vN = normalize(mat3(instanceMatrix) * normal + vec3(0., 1e-6, 0.));
  vTom = .35 + .4 * normal.y;
  ${FIM}
}`;

const DECLARACOES = 'varying vec3 vN;\nvarying float vTom;';

export const FRAGMENTO_DA_ONDA = criarFragmento(
  DECLARACOES,
  /* glsl */ `
  float longe = 0.;
  vec3 n = normalize(vN);
  float tom = tomDaLama(smoothstep(.2, .8, vTom), uCartoon);
  vec3 color = corDaLama(tom);
  float rough = mix(${glsl(LAMA.aspereza.fundo)}, ${glsl(LAMA.aspereza.alto)}, tom);`,
);

export const FRAGMENTO_LEVE_DA_ONDA = criarFragmentoLeve(
  DECLARACOES,
  /* glsl */ `
  float cobre = 1.;
  vec3 n = normalize(vN);
  vec3 color = corDaLama(tomDaLama(smoothstep(.2, .8, vTom), uCartoon));`,
);
