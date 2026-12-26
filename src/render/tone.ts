import { CustomToneMapping, ShaderChunk, type WebGLRenderer } from 'three';
import { LOOK } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

const ORIGINAL = 'vec3 CustomToneMapping( vec3 color ) { return color; }';

/**
 * O tom e a cor saem no próprio material, sem passar a tela de novo: o mesmo ACES de antes, com a
 * saturação e o contraste aplicados já na escala da tela.
 */
export function installTone(renderer: WebGLRenderer): void {
  const { saturation, contrast, exposure } = LOOK.grade;
  const graded = `vec3 CustomToneMapping( vec3 color ) {
    vec3 c = pow(ACESFilmicToneMapping(color), vec3(1. / 2.2));
    c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, ${saturation.toFixed(2)});
    return pow(clamp((c - .5) * ${contrast.toFixed(2)} + .5, 0., 1.), vec3(2.2));
  }`;
  const chunk = ShaderChunk.tonemapping_pars_fragment;
  if (chunk.includes(ORIGINAL)) {
    ShaderChunk.tonemapping_pars_fragment = chunk.replace(ORIGINAL, graded);
  } else if (!chunk.includes(graded)) {
    throw new Error('O three mudou o trecho do tom: rever render/tone.ts');
  }
  renderer.toneMapping = CustomToneMapping;
  renderer.toneMappingExposure = exposure;
}

/**
 * A névoa antes do tom, como quando a imagem passava por composição: assim o longe continua da cor
 * do horizonte do céu. Na tela, o three entrega `fogColor` já na escala da tela.
 */
export const FOG_THEN_TONE = /* glsl */ `
  #ifdef USE_FOG
  vec3 haze = fogColor;
  #ifdef TONE_MAPPING
  haze = pow(haze, vec3(2.2));
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, haze, smoothstep(fogNear, fogFar, vFogDepth));
  #endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;
