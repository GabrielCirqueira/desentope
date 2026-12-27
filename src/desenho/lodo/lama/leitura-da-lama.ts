// O que todo sombreador precisa para ler a lama: os valores comuns e as funções.
import { type Texture, Vector3, Vector4 } from 'three';
import { LAMA, RELEVO_ASSADO } from '#configuracao/lodo/aparencia-da-lama';
import { LODO } from '#configuracao/lodo/lodo';
import { CAMADAS_DO_LODO as CAMADAS } from '#configuracao/lodo/sensacao-de-limpar';
import { criarMascaraLimpa } from '#desenho/lodo/lama/enviar-mascara';
import { criarImagemDaGrade } from '#desenho/lodo/rastro-molhado';

/** Sem água na região: a lama fica só no chão. */
export const SEM_AGUA = -9;

/** Os mesmos para o piso e para o manto. */
export const UNIFORMES_DO_LODO = {
  /** A máscara fina: espessura, cordão, direção da passada e onde a lama é fina. */
  uLama: { value: criarMascaraLimpa() },
  /** O relevo assado: altura, inclinação em x e em z, e o tom. */
  uLamaAssada: { value: criarMascaraLimpa() as Texture },
  /** 0 ou 1 cobre a praça toda por igual (antes e depois); -1 usa a máscara. */
  uLamaToda: { value: -1 },
  uWet: { value: criarImagemDaGrade() },
  /** Quanto do escorrido das fachadas ainda resta, de 0 a 1. */
  uGrime: { value: 0 },
  /** Cor do lodo da região: 1, 1, 1 na praça; a feira é mais clara e avermelhada. */
  uSludgeTint: { value: new Vector3(1, 1, 1) },
  /** 1 na feira: restos de fruta e folha por cima da lama. */
  uRestos: { value: 0 },
  /** Até quanto a sujeira cobre cada peça dos montes. */
  uCapaMaxima: { value: 1 },
  /** Clareia o material dos montes, para ele se destacar da lama. */
  uDestaque: { value: 1 },
  /** 1 onde há gramado que levanta depois de limpo (o parque). */
  uGrass: { value: 0 },
  /** A altura do chão de cada casa. */
  uTerreno: { value: criarImagemDaGrade() },
  /** A altura da água em que a lama boia. */
  uAguaDaLama: { value: SEM_AGUA },
  /** O retângulo da água: meio (x, z) e metade do tamanho. */
  uLugarDaAgua: { value: new Vector4(0, 0, 0, 0) },
};

const numero = (valor: number): string => valor.toFixed(4);
const cor = (valores: readonly number[]): string => `vec3(${valores.map(numero).join(', ')})`;
const NA_IMAGEM = `(p - vec2(${numero(LODO.xDaOrigem)}, ${numero(LODO.zDaOrigem)})) / ${numero(LODO.metros)}`;

/** Declaração e leitura da lama; quem usa já declara `uDetail`. */
export const GLSL_DO_LODO = /* glsl */ `
uniform sampler2D uLama, uLamaAssada, uWet;
uniform float uLamaToda, uCapaMaxima, uDestaque;
uniform vec3 uSludgeTint;
vec4 sludgeDetail;
float wetAt(vec2 p) { return texture2D(uWet, ${NA_IMAGEM}).r; }
vec4 lamaEm(vec2 p) {
  if (uLamaToda >= 0.) return vec4(uLamaToda, 0., 0., 0.);
  return texture2D(uLama, ${NA_IMAGEM});
}
vec4 assadaEm(vec2 p) { return texture2D(uLamaAssada, p / ${numero(RELEVO_ASSADO.metros)}); }
float cobreDaLama(float t) { return smoothstep(.10, .92, t); }
float alturaDaLama(vec4 m, vec4 b) {
  return (cobreDaLama(m.r) * b.r * ${numero(LAMA.grossura)} + m.g * ${numero(LAMA.cordaoEmMetros)}) * (1. - m.a);
}
vec3 corDaLama(float alto) {
  vec3 lama = mix(${cor(LAMA.corDoFundo)}, ${cor(LAMA.corDoAlto)}, alto) * uSludgeTint;
  #ifndef USE_COLOR_ALPHA
  lama *= ${numero(LAMA.claridadeDoLeve)};
  #endif
  return lama;
}
// Os dois tons do Cartoon; na luz realista, o tom como veio.
float tomDaLama(float tom, float cartoon) {
  return mix(tom, mix(${numero(LAMA.tonsDoCartoon.escuro)}, ${numero(LAMA.tonsDoCartoon.claro)}, smoothstep(.47, .53, tom)), cartoon);
}
// O quanto a parede e o alto das peças estão sujos.
float sludgeAt(vec2 p) {
  float m = lamaEm(p).r;
  if (m < .004) return 0.;
  sludgeDetail = texture2D(uDetail, p * .27);
  return smoothstep(.3, .6, m + (sludgeDetail.b - .5) * ${numero(CAMADAS.irregularidade)});
}
vec3 sludgeColor() { return corDaLama(sludgeDetail.g * 1.15 - .12); }
// A lama seca que cobre os montes: mais clara que a do chão, para o monte aparecer no meio dela.
vec3 corDaCamada() {
  return mix(vec3(.085, .05, .024), vec3(.2, .13, .065), sludgeDetail.g * 1.15 - .12) * (.8 + .4 * sludgeDetail.b) * uSludgeTint;
}`;
