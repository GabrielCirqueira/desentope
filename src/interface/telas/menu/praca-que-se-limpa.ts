// A praça suja por cima da limpa: o mouse passa o rodo e apaga (conta de telas/Main.html).
import { createElement } from '#interface/pecas/escrever-no-html';

/** O desenho por dentro é sempre deste tamanho; a tela de pintar é maior, para a foto não borrar. */
const WIDTH = 1600;
const HEIGHT = 900;
const SHARPNESS = 1.6;
const STROKES = [
  [132, 0.5],
  [118, 1],
] as const;
/** A faixa que já vem limpa, para mostrar o gesto. */
const FIRST_STEPS = 40;
const WANDER_RADIANS_PER_MS = 0.00035;

interface Point {
  x: number;
  y: number;
}

/** Onde o ponteiro cai no desenho, com a foto cobrindo a tela toda. */
function toCanvas(x: number, y: number): Point {
  const scale = Math.max(window.innerWidth / WIDTH, window.innerHeight / HEIGHT);
  return {
    x: (x - (window.innerWidth - WIDTH * scale) / 2) / scale,
    y: (y - (window.innerHeight - HEIGHT * scale) / 2) / scale,
  };
}

function createPainter(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  context?.scale(SHARPNESS, SHARPNESS);
  if (context) context.imageSmoothingQuality = 'high';
  const dirty = new Image();
  const stroke = (from: Point, to: Point): void => {
    if (!context) return;
    context.globalCompositeOperation = 'destination-out';
    context.lineCap = 'round';
    for (const [width, alpha] of STROKES) {
      context.globalAlpha = alpha;
      context.lineWidth = width;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x, to.y);
      context.stroke();
    }
    context.globalAlpha = 1;
  };
  const reset = (): void => {
    if (!context || !dirty.complete) return;
    context.globalCompositeOperation = 'source-over';
    context.drawImage(dirty, 0, 0, WIDTH, HEIGHT);
    let last: Point | null = null;
    for (let i = 0; i <= FIRST_STEPS; i++) {
      const t = i / FIRST_STEPS;
      const next = { x: 600 + 330 * t, y: 812 - 250 * t + Math.sin(t * 5) * 40 };
      if (last) stroke(last, next);
      last = next;
    }
  };
  dirty.addEventListener('load', reset);
  dirty.src = '/ui/menu-sujo.webp';
  return { stroke, reset };
}

export function createMenuWipe(screen: HTMLElement) {
  const photo = createElement(screen, 'menu-photo', 'img') as HTMLImageElement;
  photo.src = '/ui/menu-limpo.webp';
  photo.alt = '';
  const canvas = createElement(screen, 'menu-photo', 'canvas') as HTMLCanvasElement;
  canvas.width = WIDTH * SHARPNESS;
  canvas.height = HEIGHT * SHARPNESS;
  const squeegee = createElement(screen, 'menu-squeegee', 'img') as HTMLImageElement;
  squeegee.src = '/ui/rodo.webp';
  squeegee.alt = '';
  const painter = createPainter(canvas);
  let last: Point | null = null;
  let moved = false;
  let frame = 0;

  const move = (x: number, y: number): void => {
    const point = toCanvas(x, y);
    if (last) painter.stroke(last, point);
    last = point;
    squeegee.style.left = `${x}px`;
    squeegee.style.top = `${y}px`;
  };
  screen.addEventListener('pointermove', (event) => {
    moved = true;
    // O traço não passa por baixo dos botões.
    if ((event.target as HTMLElement).closest('button, nav')) last = null;
    else move(event.clientX, event.clientY);
  });
  screen.addEventListener('pointerleave', () => {
    last = null;
  });
  /** Com o controle, o rodo passeia sozinho, devagar. */
  const wander = (time: number): void => {
    frame = requestAnimationFrame(wander);
    const gamepad = navigator.getGamepads?.().some((pad) => pad);
    if (!gamepad || moved) return;
    const turn = time * WANDER_RADIANS_PER_MS;
    move(
      window.innerWidth * (0.66 + 0.24 * Math.sin(turn)),
      window.innerHeight * (0.55 + 0.3 * Math.sin(turn * 2.3)),
    );
  };

  return {
    /** Entrando no menu de novo, a sujeira volta. */
    reset: painter.reset,
    start(): void {
      moved = false;
      last = null;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(wander);
    },
    stop(): void {
      cancelAnimationFrame(frame);
    },
  };
}
