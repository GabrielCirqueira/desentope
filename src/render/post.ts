import {
  HalfFloatType,
  type PerspectiveCamera,
  type Scene,
  ShaderMaterial,
  Vector2,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { LOOK } from '../config/look';
import type { QualityPreset } from '../config/quality';

const GRADE_VERTEX = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

// Cores vivas e uma vinheta leve: roda em todos os níveis, por último.
const GRADE_FRAGMENT = /* glsl */ `
uniform sampler2D tDiffuse;
uniform float uSaturation, uContrast, uVignette;
varying vec2 vUv;
void main(){
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, uSaturation);
  c = (c - .5) * uContrast + .5;
  vec2 d = vUv - .5;
  c *= 1. - uVignette * smoothstep(.2, .75, dot(d, d) * 2.);
  gl_FragColor = vec4(c, 1.);
}`;

export interface Post {
  /** Desenha a cena com o acabamento direto na tela. */
  render(): void;
  dispose(): void;
}

function gradePass(): ShaderPass {
  const { saturation, contrast, vignette } = LOOK.post;
  return new ShaderPass(
    new ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uSaturation: { value: saturation },
        uContrast: { value: contrast },
        uVignette: { value: vignette },
      },
      vertexShader: GRADE_VERTEX,
      fragmentShader: GRADE_FRAGMENT,
    }),
  );
}

/**
 * Ordem: cena, brilho, tom (do renderer), suavização, cor final. A sombra de contato do roadmap não
 * entrou: o `GTAOPass` não existe mais no three 0.188.
 */
export function createPost(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: PerspectiveCamera,
  preset: QualityPreset,
): Post {
  const size = renderer.getDrawingBufferSize(new Vector2());
  const target = new WebGLRenderTarget(size.x, size.y, {
    type: HalfFloatType,
    samples: preset.post.msaa ? LOOK.post.msaaSamples : 0,
  });
  const composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(1);
  // Só a cena tem bordas para suavizar. O outro alvo recebe apenas os passos de tela cheia, e
  // suavizá-lo custava uma resolução a mais por quadro sem mudar a imagem. Vale porque a cena é
  // desenhada no `renderTarget2` e o número de trocas por quadro é par.
  composer.renderTarget1.samples = 0;
  composer.addPass(new RenderPass(scene, camera));
  if (preset.post.bloom) {
    const { bloomStrength, bloomRadius, bloomThreshold } = LOOK.post;
    const half = new Vector2(size.x / 2, size.y / 2);
    composer.addPass(new UnrealBloomPass(half, bloomStrength, bloomRadius, bloomThreshold));
  }
  composer.addPass(new OutputPass());
  if (preset.post.fxaa) composer.addPass(new FXAAPass());
  composer.addPass(gradePass());

  let width = size.x;
  let height = size.y;
  return {
    render() {
      renderer.getDrawingBufferSize(size);
      if (size.x !== width || size.y !== height) {
        width = size.x;
        height = size.y;
        composer.setSize(width, height);
      }
      composer.render();
    },
    dispose() {
      composer.dispose();
    },
  };
}
