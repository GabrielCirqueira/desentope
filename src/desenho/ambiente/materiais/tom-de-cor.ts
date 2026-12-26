// O ajuste final de cor da imagem.
import { CustomToneMapping, ShaderChunk, type WebGLRenderer } from 'three';
import { LUZ_REALISTA } from '#configuracao/ambiente/luz-realista';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

const ORIGINAL = 'vec3 CustomToneMapping( vec3 color ) { return color; }';

/**
 * O tom e a cor saem no próprio material, sem passar a tela de novo: o mesmo ACES de antes, com a
 * saturação e o contraste aplicados já na escala da tela.
 */
export function instalarTom(desenhista: WebGLRenderer, realista: boolean): void {
  const { saturation, contraste, exposicao } = realista ? LUZ_REALISTA.grade : OLHAR.grade;
  const corrigido = `vec3 CustomToneMapping( vec3 color ) {
    vec3 c = pow(ACESFilmicToneMapping(color), vec3(1. / 2.2));
    c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, ${saturation.toFixed(2)});
    return pow(clamp((c - .5) * ${contraste.toFixed(2)} + .5, 0., 1.), vec3(2.2));
  }`;
  const pedaco = ShaderChunk.tonemapping_pars_fragment;
  if (pedaco.includes(ORIGINAL)) {
    ShaderChunk.tonemapping_pars_fragment = pedaco.replace(ORIGINAL, corrigido);
  } else if (!pedaco.includes(corrigido)) {
    throw new Error('O three mudou o trecho do tom: rever este arquivo');
  }
  desenhista.toneMapping = CustomToneMapping;
  desenhista.toneMappingExposure = exposicao;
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
