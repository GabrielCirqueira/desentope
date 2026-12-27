// Os restos de fruta e folha pintados na lama da feira. Só para o sombreador de pixel: usa `fwidth`.
import { RESTOS_DA_FEIRA as RESTOS } from '#configuracao/lodo/aparencia-da-lama';

const numero = (valor: number): string => valor.toFixed(4);
const [LARANJA, AMARELO, VERDE, VERMELHO] = RESTOS.cores.map(
  (cor) => `vec3(${cor.map(numero).join(', ')})`,
);

/** Quem usa já declara `uDetail`. Um resto por quadrado, torto, de tamanho variado e aos montinhos. */
export const GLSL_DOS_RESTOS = /* glsl */ `
uniform float uRestos;
float luzDaSombra(float cartoon) { return 1. + uRestos * cartoon * ${numero(RESTOS.luzNaSombraDoCartoon - 1)}; }
vec3 comRestos(vec3 lama, vec2 p) {
  float longe = distance(cameraPosition.xz, p);
  if (uRestos < .5 || longe > ${numero(RESTOS.somemEmMetros)}) return lama;
  vec2 q = p / ${numero(RESTOS.quadradoEmMetros)}, casa = floor(q);
  vec3 s = fract(sin(vec3(dot(casa, vec2(127.1, 311.7)), dot(casa, vec2(269.5, 183.3)), dot(casa, vec2(419.2, 371.9)))) * 43758.5453);
  float junto = smoothstep(${numero(RESTOS.montinho.de)}, ${numero(RESTOS.montinho.ate)}, texture2D(uDetail, casa * ${numero(RESTOS.quadradoEmMetros * RESTOS.montinho.porMetro)}).g);
  vec2 d = (fract(q) - .5 - (s.xy - .5) * .4) * ${numero(RESTOS.quadradoEmMetros)};
  float giro = s.y * 6.2832, c = cos(giro), e = sin(giro);
  d = vec2(c * d.x + e * d.y, c * d.y - e * d.x);
  d.y += d.x * d.x * mix(1., 7., s.x);
  float r = length(d / (vec2(${numero(RESTOS.meioCompridoEmMetros)}, ${numero(RESTOS.meiaLarguraEmMetros)}) * mix(.5, 1., fract(s.x * 7.))));
  float borda = clamp(fwidth(r), .08, 1.);
  float cobre = step(s.x, ${numero(RESTOS.parteDosQuadrados)} * junto) * (1. - smoothstep(1. - borda, 1. + borda, r));
  vec3 resto = s.z < .2 ? ${LARANJA} : s.z < .35 ? ${AMARELO} : s.z < .85 ? ${VERDE} : ${VERMELHO};
  return mix(lama, mix(resto, lama, .25) * (.55 + .45 * r), cobre * (1. - smoothstep(${numero(RESTOS.somemEmMetros * 0.6)}, ${numero(RESTOS.somemEmMetros)}, longe)));
}`;
