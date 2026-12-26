import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import { SALE_VIEW } from '#configuracao/jogador/pontos-de-uso';

/** Visor da coleta: um número desenhado numa textura pequena. */
export function createSaleDisplay(anchor: Object3D) {
  const { widthMeters, heightMeters, pixelWidth, pixelHeight } = SALE_VIEW.display;
  const canvas = document.createElement('canvas');
  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  const context = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const panel = new Mesh(
    new PlaneGeometry(widthMeters, heightMeters),
    new MeshBasicMaterial({ map: texture }),
  );
  anchor.add(panel);
  let shown = -1;

  return {
    show(value: number): void {
      if (!context || value === shown) return;
      shown = value;
      context.fillStyle = SALE_VIEW.displayBackground;
      context.fillRect(0, 0, pixelWidth, pixelHeight);
      context.fillStyle = SALE_VIEW.displayText;
      context.font = `bold ${pixelHeight * 0.7}px monospace`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(String(value), pixelWidth / 2, pixelHeight / 2, pixelWidth - 8);
      texture.needsUpdate = true;
    },
    dispose(): void {
      anchor.remove(panel);
      panel.geometry.dispose();
      panel.material.dispose();
      texture.dispose();
    },
  };
}
