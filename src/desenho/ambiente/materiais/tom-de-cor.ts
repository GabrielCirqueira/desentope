// O ajuste final de cor da imagem.
import { CineonToneMapping, CustomToneMapping, ShaderChunk, type WebGLRenderer } from 'three';
import { LUZ_REALISTA } from '#configuracao/ambiente/luz-realista';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

type Grade = typeof LUZ_REALISTA.grade | typeof OLHAR.grade;

const ORIGINAL = 'vec3 CustomToneMapping( vec3 color ) { return color; }';

// O three guarda o sombreador pronto pelo número do tom. Com um só, o Leve e os outros níveis
// dividiriam a mesma cor ao trocar com o jogo aberto: o Leve usa o lugar do Cineon, que é vago.
const VAGO = 'vec3 CineonToneMapping( vec3 color ) {';

/**
 * O tom e a cor saem no próprio material, sem passar a tela de novo: o mesmo ACES de antes, com a
 * saturação e o contraste aplicados já na escala da tela.
 */
function escreverTom(nome: string, { saturation, contraste }: Grade): string {
  return `vec3 ${nome}( vec3 color ) {
    vec3 c = pow(ACESFilmicToneMapping(color), vec3(1. / 2.2));
    c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, ${saturation.toFixed(2)});
    return pow(clamp((c - .5) * ${contraste.toFixed(2)} + .5, 0., 1.), vec3(2.2));
  }`;
}

function prepararTons(): void {
  const pedaco = ShaderChunk.tonemapping_pars_fragment;
  if (pedaco.includes('vec3 CineonOriginal(')) return;
  if (!pedaco.includes(ORIGINAL) || !pedaco.includes(VAGO))
    throw new Error('O three mudou o trecho do tom: rever este arquivo');
  const livre = pedaco
    .replace(ORIGINAL, escreverTom('CustomToneMapping', LUZ_REALISTA.grade))
    .replace(VAGO, VAGO.replace('CineonToneMapping', 'CineonOriginal'));
  ShaderChunk.tonemapping_pars_fragment = `${livre}\n${escreverTom('CineonToneMapping', OLHAR.grade)}`;
}

/** Pode ser chamado de novo para mudar de nível com o jogo aberto. */
export function instalarTom(desenhista: WebGLRenderer, realista: boolean): void {
  prepararTons();
  desenhista.toneMapping = realista ? CustomToneMapping : CineonToneMapping;
  desenhista.toneMappingExposure = (realista ? LUZ_REALISTA : OLHAR).grade.exposicao;
}

/**
 * A névoa antes do tom, como quando a imagem passava por composição: assim o longe continua da cor
 * do horizonte do céu. Na tela, o three entrega `fogColor` já na escala da tela.
 */
export const NEBLINA_ENTAO_TOM = /* glsl */ `
  #ifdef USE_FOG
  vec3 haze = fogColor;
  #ifdef TONE_MAPPING
  haze = pow(haze, vec3(2.2));
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, haze, smoothstep(fogNear, fogFar, vFogDepth));
  #endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;
