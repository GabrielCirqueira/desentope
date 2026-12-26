import { PCFShadowMap, WebGLRenderer } from 'three';
import {
  QUALITY_PRESETS,
  type QualityLevel,
  type QualityPreset,
} from '#configuracao/qualidade/niveis';
import { installTone } from '#desenho/ambiente/materiais/tom-de-cor';

/** Quantos pixels desenhar por ponto da tela, sem passar do limite total. */
export function getPixelRatio(
  width: number,
  height: number,
  deviceRatio: number,
  preset: QualityPreset,
): number {
  const ratio = Math.min(deviceRatio, preset.maxPixelRatio);
  const pixels = width * height * ratio * ratio;
  if (pixels <= preset.maxRenderPixels) return ratio;
  return ratio * Math.sqrt(preset.maxRenderPixels / pixels);
}

/** `scale` é o quanto da resolução é usado. */
export function fitRenderer(
  renderer: WebGLRenderer,
  parent: HTMLElement,
  preset: QualityPreset,
  scale = preset.maxScale,
): void {
  const { clientWidth, clientHeight } = parent;
  const ratio = getPixelRatio(clientWidth, clientHeight, window.devicePixelRatio, preset);
  renderer.setPixelRatio(ratio * scale);
  renderer.setSize(clientWidth, clientHeight);
}

export function createRenderer(parent: HTMLElement, level: QualityLevel): WebGLRenderer {
  const preset = QUALITY_PRESETS[level];
  const renderer = new WebGLRenderer({
    antialias: preset.antialias,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = preset.shadows;
  // A barraca da feira é montada com um corte que sobe (tópico 188).
  renderer.localClippingEnabled = true;
  installTone(renderer);
  renderer.shadowMap.type = PCFShadowMap;
  fitRenderer(renderer, parent, preset);
  parent.append(renderer.domElement);
  return renderer;
}
