// O placar no alto do prédio do norte, visível da praça toda.
import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  type Scene,
  SRGBColorSpace,
} from 'three';
import { SCOREBOARD as BOARD } from '#configuracao/lixo/sensacao-da-puxada';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { getGlow } from '#desenho/qualidade/reduzir-brilhos';

/** A tela do modelo vem com as cores da paleta: ganha coordenadas para receber o desenho. */
function fitScreen(screen: Object3D, texture: CanvasTexture): void {
  if (!(screen instanceof Mesh)) throw new Error('O placar não tem a tela `screen`');
  const geometry = screen.geometry.clone();
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (!box) return;
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv').clone();
  for (let i = 0; i < position.count; i++) {
    const u = (position.getX(i) - box.min.x) / (box.max.x - box.min.x);
    const v = (position.getY(i) - box.min.y) / (box.max.y - box.min.y);
    uv.setXY(i, u, v);
  }
  geometry.setAttribute('uv', uv);
  screen.geometry = geometry;
  screen.material = new MeshBasicMaterial({ map: texture, fog: false });
}

/** A última palavra é o número, grande; o resto é o rótulo, em cima. */
function paint(context: CanvasRenderingContext2D, text: string, dim: boolean): void {
  const { widthPixels: width, heightPixels: height } = BOARD;
  const cut = text.lastIndexOf(' ');
  context.fillStyle = BOARD.background;
  context.fillRect(0, 0, width, height);
  context.fillStyle = dim ? BOARD.blinkColor : BOARD.color;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = BOARD.labelFont;
  context.fillText(text.slice(0, cut), width / 2, height * BOARD.labelHeight, width * 0.94);
  context.font = BOARD.numberFont;
  context.fillText(text.slice(cut + 1), width / 2, height * BOARD.numberHeight, width * 0.94);
}

export function createScoreboard(scene: Scene, models: ModelStore) {
  const canvas = document.createElement('canvas');
  canvas.width = BOARD.widthPixels;
  canvas.height = BOARD.heightPixels;
  const context = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const model = models.getModel('scoreboard').clone();
  const screen = model.getObjectByName('screen');
  if (!screen) throw new Error('O placar não tem a tela `screen`');
  fitScreen(screen, texture);
  model.position.set(BOARD.x, BOARD.y, BOARD.z);
  scene.add(model);
  let shown = '';
  let shownDim = false;
  return {
    /** Só redesenha quando o texto ou o pisca muda. Com a praça toda limpa, o número pisca. */
    set(text: string): void {
      const dim =
        text.includes('100') &&
        Math.floor((performance.now() * getGlow(scene)) / BOARD.blinkMs) % 2 === 1;
      if (!context || (text === shown && dim === shownDim)) return;
      shown = text;
      shownDim = dim;
      paint(context, text, dim);
      texture.needsUpdate = true;
    },
  };
}
