// Trechos do sombreador que só os modelos detalhados usam: relevo, brilho do material e sombra macia.
// Quem tem cor nas pontas (`USE_COLOR_ALPHA`) é detalhado.
import { LUZ_REALISTA } from '#configuracao/ambiente/luz-realista';
import { LAMA } from '#configuracao/lodo/aparencia-da-lama';
import { BRILHO_DO_CARTOON } from '#desenho/ambiente/materiais/luz-em-faixas';
import { RELEVO_DO_ULTRA } from '#desenho/ambiente/materiais/textura-ultra';
import { glsl, TIPO, TIPO_DA_FOLHAGEM } from '#desenho/ambiente/materiais/trechos-do-sombreador';

const L = LUZ_REALISTA;
const R = L.relevo;

export const FUNCOES_REALISTAS = /* glsl */ `
#ifdef USE_COLOR_ALPHA
float reliefAt(vec2 p, float grain, float wave) {
  // Girado: o sorteio é uma grade reta, que de perto pareceria feita de quadradinhos.
  vec2 turned = vec2(p.x * .819 - p.y * .574, p.x * .574 + p.y * .819);
  vec2 other = vec2(p.x * .454 + p.y * .891, p.y * .454 - p.x * .891);
  vec4 g = texture2D(uDetail, turned * ${glsl(R.graoPorMetro)});
  return (g.a * .5 + g.g * .5) * grain + texture2D(uDetail, other * ${glsl(R.ondaPorMetro)}).b * wave;
}
float brightness(vec3 n, vec3 l, vec3 v, float rough) {
  vec3 h = normalize(l + v);
  float a = rough * rough, a2 = a * a, nh = max(dot(n, h), 0.);
  float d = nh * nh * (a2 - 1.) + 1.;
  float k = a * .5 + .01, nl = max(dot(n, l), 0.), nv = max(dot(n, v), 0.);
  float f = .04 + .96 * pow(1. - max(dot(v, h), 0.), 5.);
  return a2 / (PI * d * d) * f * .25 / ((nl * (1. - k) + k) * (nv * (1. - k) + k));
}
#endif`;

/** Muda a normal, a cor e a aspereza. Vem depois do lodo e da água, antes do sol. */
export const RELEVO = /* glsl */ `
#ifdef USE_COLOR_ALPHA
vec3 eyeDir = normalize(cameraPosition - vW);
float rough = ${glsl(L.aspereza.fosca)};
{
  float high = max(color.r, max(color.g, color.b)), low = min(color.r, min(color.g, color.b));
  bool leaf = ${TIPO_DA_FOLHAGEM};
  bool stone = vKind < ${glsl(TIPO.ultimoChao + 0.5)} || vKind > ${glsl(TIPO.primeiraParede - 0.5)};
  // Cor viva é pintura e claro liso é plástico: os dois brilham e não têm grão.
  float paint = leaf || stone ? 0. : max(smoothstep(.45, .7, (high - low) / max(high, .001)) * smoothstep(.12, .3, high), smoothstep(.45, .7, high));
  rough = mix(rough, ${glsl(L.aspereza.pintada)}, paint);
  if (leaf) rough = .55;
  // Na mão o relevo escorregaria; onde há a textura do Ultra seriam dois; o cartoon é liso.
  float near = held ? 0. : (1. - mudQ) * (1. - ultra) * (1. - uCartoon) * (1. - smoothstep(${glsl(R.alcanceEmMetros * 0.4)}, ${glsl(R.alcanceEmMetros)}, distance(cameraPosition, vW)));
  if (leaf) {
    // De três lados, pelo peso de cada um: de um lado só o desenho estica na curva da copa.
    vec3 side = abs(n) / (abs(n.x) + abs(n.y) + abs(n.z));
    vec3 at = vW * ${glsl(L.tufo.porMetro)};
    float clump = texture2D(uDetail, at.zy).a * side.x + texture2D(uDetail, at.xz).a * side.y + texture2D(uDetail, at.xy).a * side.z;
    float lit = mix(${glsl(L.tufo.escuro)}, ${glsl(L.tufo.claro)}, smoothstep(.25, .75, clump));
    color *= lit;
    ambient *= mix(1., lit, .4);
  }
  if (near > 0.) {
    bool flatTop = abs(n.y) > .7;
    bool sideX = abs(n.x) > abs(n.z);
    vec2 at = flatTop ? vW.xz : wall;
    float force = near * (leaf ? ${glsl(R.forcaNaFolha)} : stone ? 1. : ${glsl(R.forcaEmObjetos)} * (1. - paint));
    float grain = ${glsl(R.forcaDoGrao)} * force, wave = ${glsl(R.forcaDaOnda)} * force;
    float h0 = reliefAt(at, grain, wave);
    float hu = reliefAt(at + vec2(.012, 0.), grain, wave) - h0;
    float hv = reliefAt(at + vec2(0., .012), grain, wave) - h0;
    vec3 along = flatTop ? vec3(1., 0., 0.) : sideX ? vec3(0., 0., 1.) : vec3(1., 0., 0.);
    vec3 across = flatTop ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
    n = normalize(n - (along * hu + across * hv) * 2.6);
    normal = normalize((viewMatrix * vec4(n, 0.)).xyz);
    float tone = h0 / max(grain + wave, .001) - .5;
    color *= 1. + tone * ${glsl(R.manchaNaCor)} * near * (1. - paint) * (stone || leaf ? 2. : 1.);
    ambient *= 1. + tone * .5 * near * (1. - paint);
    // Só piso e parede: em peça pequena o brilho quebrado vira pontinho branco.
    if (stone) rough = clamp(rough - tone * .25, .2, 1.);
  }
}
${RELEVO_DO_ULTRA}
#endif`;

/** A lama molhada brilha no fundo; de longe, não: viraria pontinho piscando. */
export const BRILHO_DA_LAMA = /* glsl */ `
#ifdef USE_COLOR_ALPHA
if (mudQ > 0.) {
  float far = smoothstep(${glsl(LAMA.brilhoAcabaEmMetros.de)}, ${glsl(LAMA.brilhoAcabaEmMetros.ate)}, distance(cameraPosition, vW));
  rough = mix(rough, mix(mix(${glsl(LAMA.aspereza.fundo)}, ${glsl(LAMA.aspereza.alto)}, mudTone), .75, far), mudQ);
}
#endif`;

/** Oito leituras em círculo, giradas a cada pixel: a borda da sombra fica macia. */
export const SOMBRA_MACIA = /* glsl */ `
{
  float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832;
  float reach = ${glsl(L.sombraMaciaEmPontos / 1024)};
  shade = 0.;
  for (int i = 0; i < 8; i++) {
    float angle = turn + float(i) * 2.39996;
    shade += texture(directionalShadowMap[0], spot + vec3(cos(angle), sin(angle), 0.) * reach * sqrt((float(i) + .5) / 8.));
  }
  shade *= .125;
}`;

/** O brilho do sol e o reflexo do céu. `sunLight` já traz a sombra. */
export const BRILHO = /* glsl */ `
#ifdef USE_COLOR_ALPHA
#ifdef DETAIL_FULL
rough = mix(rough, ${glsl(L.aspereza.molhada)}, wet * .8);
#endif
vec3 shine = sun * brightness(n, uSun, eyeDir, rough);
#if NUM_HEMI_LIGHTS > 0
float edgeOn = pow(1. - max(dot(n, eyeDir), 0.), 5.);
vec3 skyAt = mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, smoothstep(-.3, .5, reflect(-eyeDir, n).y));
shine += skyAt * vOpen * ${glsl(L.reflexoDoCeu)} * (1. - rough) * (.06 + .94 * edgeOn);
#endif
${BRILHO_DO_CARTOON}
#ifdef HELD
sun *= .6;
#else
if (vW.y > -.05) glow += min(shine, vec3(1.2));
else sun *= .6;
#endif
#endif`;
