import {
  Box3,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { SHELF } from '../config/interactions';
import { RARES, type RareId } from '../config/rares';
import { addLights } from './lights';
import type { ModelStore } from './model-loader';

const { cellPixels, columns, rows, fovDegrees, margin } = SHELF.thumbnails;

/** Enquadra o modelo, visto um pouco de cima e de lado. */
function frame(camera: PerspectiveCamera, box: Box3): void {
  const size = box.getSize(new Vector3()).length();
  const center = box.getCenter(new Vector3());
  const distance = (size * margin) / (2 * Math.tan((fovDegrees * Math.PI) / 360));
  camera.position.set(0.45, 0.4, 1).normalize().multiplyScalar(distance).add(center);
  camera.lookAt(center);
}

/** Desenha um raro na célula dele da folha. */
function drawCell(
  sheet: CanvasRenderingContext2D,
  renderer: WebGLRenderer,
  target: WebGLRenderTarget,
  models: ModelStore,
  id: RareId,
  index: number,
): void {
  const scene = new Scene();
  addLights(scene);
  const model = models.getModel(id).clone();
  scene.add(model);
  const camera = new PerspectiveCamera(fovDegrees, 1, 0.01, 50);
  frame(camera, new Box3().setFromObject(model));
  renderer.clear();
  renderer.render(scene, camera);
  const pixels = new Uint8ClampedArray(cellPixels * cellPixels * 4);
  renderer.readRenderTargetPixels(target, 0, 0, cellPixels, cellPixels, pixels);
  const cell = new OffscreenCanvas(cellPixels, cellPixels);
  cell.getContext('2d')?.putImageData(new ImageData(pixels, cellPixels, cellPixels), 0, 0);
  const x = (index % columns) * cellPixels;
  const y = Math.floor(index / columns) * cellPixels;
  // O WebGL entrega as linhas de baixo para cima.
  sheet.save();
  sheet.translate(x, y + cellPixels);
  sheet.scale(1, -1);
  sheet.drawImage(cell, 0, 0);
  sheet.restore();
}

/** Uma imagem de 6 × 4 com os 24 raros, feita uma vez só. */
export function renderRareSheet(renderer: WebGLRenderer, models: ModelStore): string {
  const canvas = document.createElement('canvas');
  canvas.width = columns * cellPixels;
  canvas.height = rows * cellPixels;
  const sheet = canvas.getContext('2d');
  if (!sheet) return '';
  const target = new WebGLRenderTarget(cellPixels, cellPixels);
  target.texture.colorSpace = SRGBColorSpace;
  const alpha = renderer.getClearAlpha();
  renderer.setClearAlpha(0);
  renderer.setRenderTarget(target);
  for (const [index, { id }] of RARES.entries()) {
    drawCell(sheet, renderer, target, models, id, index);
  }
  renderer.setRenderTarget(null);
  renderer.setClearAlpha(alpha);
  target.dispose();
  return canvas.toDataURL();
}
