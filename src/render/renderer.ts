import { PCFShadowMap, WebGLRenderer } from 'three';
import { QUALITY } from '../config/quality';

/** Quantos pixels desenhar por ponto da tela, sem passar do limite total. */
export function getPixelRatio(width: number, height: number, deviceRatio: number): number {
  const ratio = Math.min(deviceRatio, QUALITY.maxPixelRatio);
  const pixels = width * height * ratio * ratio;
  if (pixels <= QUALITY.maxRenderPixels) return ratio;
  return ratio * Math.sqrt(QUALITY.maxRenderPixels / pixels);
}

/** `scale` é o quanto a resolução automática reduziu. */
export function fitRenderer(renderer: WebGLRenderer, parent: HTMLElement, scale = 1): void {
  const { clientWidth, clientHeight } = parent;
  renderer.setPixelRatio(getPixelRatio(clientWidth, clientHeight, window.devicePixelRatio) * scale);
  renderer.setSize(clientWidth, clientHeight);
}

export function createRenderer(parent: HTMLElement): WebGLRenderer {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  fitRenderer(renderer, parent);
  parent.append(renderer.domElement);
  return renderer;
}
