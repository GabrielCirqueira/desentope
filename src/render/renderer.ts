import { PCFShadowMap, WebGLRenderer } from 'three';

const MAX_PIXEL_RATIO = 2;

export function createRenderer(parent: HTMLElement): WebGLRenderer {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setSize(parent.clientWidth, parent.clientHeight);
  parent.append(renderer.domElement);
  return renderer;
}
