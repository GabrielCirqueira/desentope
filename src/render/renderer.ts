import { ACESFilmicToneMapping, PCFShadowMap, WebGLRenderer } from 'three';
import { LOOK } from '../config/look';
import { QUALITY, QUALITY_PRESETS, type QualityLevel } from '../config/quality';

/** Quantos pixels desenhar por ponto da tela, sem passar do limite total. */
export function getPixelRatio(
  width: number,
  height: number,
  deviceRatio: number,
  maxRenderPixels: number,
): number {
  const ratio = Math.min(deviceRatio, QUALITY.maxPixelRatio);
  const pixels = width * height * ratio * ratio;
  if (pixels <= maxRenderPixels) return ratio;
  return ratio * Math.sqrt(maxRenderPixels / pixels);
}

/** `scale` é o quanto a resolução automática reduziu. */
export function fitRenderer(
  renderer: WebGLRenderer,
  parent: HTMLElement,
  maxRenderPixels: number,
  scale = 1,
): void {
  const { clientWidth, clientHeight } = parent;
  const ratio = getPixelRatio(clientWidth, clientHeight, window.devicePixelRatio, maxRenderPixels);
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
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = LOOK.toneMappingExposure;
  renderer.shadowMap.type = PCFShadowMap;
  fitRenderer(renderer, parent, preset.maxRenderPixels);
  parent.append(renderer.domElement);
  return renderer;
}
