import { Vector2, type WebGLRenderer } from 'three';

const UPDATE_SECONDS = 0.5;
const buffer = new Vector2();

/** Medidor de quadros, chamadas de desenho e triângulos. Só em desenvolvimento. */
export function createDebugOverlay(parent: HTMLElement, renderer: WebGLRenderer, label: string) {
  const box = document.createElement('div');
  box.style.cssText =
    'position:fixed;left:8px;bottom:8px;z-index:20;padding:4px 8px;color:#fff;background:#0009;font:12px monospace;pointer-events:none';
  parent.append(box);
  let frames = 0;
  let elapsed = 0;
  return {
    update(frameSeconds: number): void {
      frames += 1;
      elapsed += frameSeconds;
      if (elapsed < UPDATE_SECONDS) return;
      const { calls, triangles } = renderer.info.render;
      const size = renderer.getDrawingBufferSize(buffer);
      box.textContent = `${Math.round(frames / elapsed)} fps · ${calls} draws · ${triangles} tri · ${size.x}×${size.y} · ${label}`;
      frames = 0;
      elapsed = 0;
    },
  };
}
