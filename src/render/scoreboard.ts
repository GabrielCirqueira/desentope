// O placar no alto do prédio do norte, visível da praça toda.
import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  type Scene,
  SRGBColorSpace,
} from 'three';
import { SCOREBOARD as BOARD } from '../config/feel';

export function createScoreboard(scene: Scene) {
  const canvas = document.createElement('canvas');
  canvas.width = BOARD.widthPixels;
  canvas.height = BOARD.heightPixels;
  const context = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const mesh = new Mesh(
    new PlaneGeometry(BOARD.widthMeters, BOARD.heightMeters),
    new MeshBasicMaterial({ map: texture, fog: false }),
  );
  mesh.position.set(BOARD.x, BOARD.y, BOARD.z);
  scene.add(mesh);
  let shown = '';
  return {
    /** Só redesenha quando o texto muda. */
    set(text: string): void {
      if (!context || text === shown) return;
      shown = text;
      context.fillStyle = BOARD.background;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = BOARD.color;
      context.font = BOARD.font;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width * 0.94);
      texture.needsUpdate = true;
    },
  };
}
