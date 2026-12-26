// A praça suja por cima da limpa: o mouse passa o rodo e apaga (conta de telas/Main.html).
import { criarElemento } from '#interface/pecas/escrever-no-html';

/** O desenho por dentro é sempre deste tamanho; a tela de pintar é maior, para a foto não borrar. */
const LARGURA = 1600;
const ALTURA = 900;
const NITIDEZ = 1.6;
const PINCELADAS = [
  [132, 0.5],
  [118, 1],
] as const;
/** A faixa que já vem limpa, para mostrar o gesto. */
const PRIMEIROS_PASSOS = 40;
const PASSEIO_EM_RADIANOS_POR_MS = 0.00035;

interface Ponto {
  x: number;
  y: number;
}

/** Onde o ponteiro cai no desenho, com a foto cobrindo a tela toda. */
function paraCanvas(x: number, y: number): Ponto {
  const escala = Math.max(window.innerWidth / LARGURA, window.innerHeight / ALTURA);
  return {
    x: (x - (window.innerWidth - LARGURA * escala) / 2) / escala,
    y: (y - (window.innerHeight - ALTURA * escala) / 2) / escala,
  };
}

function criarPintor(canvas: HTMLCanvasElement) {
  const contexto = canvas.getContext('2d');
  contexto?.scale(NITIDEZ, NITIDEZ);
  if (contexto) contexto.imageSmoothingQuality = 'high';
  const sujo = new Image();
  const pincelada = (from: Ponto, ate: Ponto): void => {
    if (!contexto) return;
    contexto.globalCompositeOperation = 'destination-out';
    contexto.lineCap = 'round';
    for (const [largura, alpha] of PINCELADAS) {
      contexto.globalAlpha = alpha;
      contexto.lineWidth = largura;
      contexto.beginPath();
      contexto.moveTo(from.x, from.y);
      contexto.lineTo(ate.x, ate.y);
      contexto.stroke();
    }
    contexto.globalAlpha = 1;
  };
  const zerar = (): void => {
    if (!contexto || !sujo.complete) return;
    contexto.globalCompositeOperation = 'source-over';
    contexto.drawImage(sujo, 0, 0, LARGURA, ALTURA);
    let ultimo: Ponto | null = null;
    for (let i = 0; i <= PRIMEIROS_PASSOS; i++) {
      const t = i / PRIMEIROS_PASSOS;
      const proximo = { x: 600 + 330 * t, y: 812 - 250 * t + Math.sin(t * 5) * 40 };
      if (ultimo) pincelada(ultimo, proximo);
      ultimo = proximo;
    }
  };
  sujo.addEventListener('load', zerar);
  sujo.src = '/ui/menu-sujo.webp';
  return { pincelada, zerar };
}

export function criarLimpezaDoMenu(tela: HTMLElement) {
  const foto = criarElemento(tela, 'menu-photo', 'img') as HTMLImageElement;
  foto.src = '/ui/menu-limpo.webp';
  foto.alt = '';
  const canvas = criarElemento(tela, 'menu-photo', 'canvas') as HTMLCanvasElement;
  canvas.width = LARGURA * NITIDEZ;
  canvas.height = ALTURA * NITIDEZ;
  const rodo = criarElemento(tela, 'menu-squeegee', 'img') as HTMLImageElement;
  rodo.src = '/ui/rodo.webp';
  rodo.alt = '';
  const pintor = criarPintor(canvas);
  let ultimo: Ponto | null = null;
  let moveu = false;
  let quadro = 0;

  const mover = (x: number, y: number): void => {
    const ponto = paraCanvas(x, y);
    if (ultimo) pintor.pincelada(ultimo, ponto);
    ultimo = ponto;
    rodo.style.left = `${x}px`;
    rodo.style.top = `${y}px`;
  };
  tela.addEventListener('pointermove', (evento) => {
    moveu = true;
    // O traço não passa por baixo dos botões.
    if ((evento.target as HTMLElement).closest('button, nav')) ultimo = null;
    else mover(evento.clientX, evento.clientY);
  });
  tela.addEventListener('pointerleave', () => {
    ultimo = null;
  });
  /** Com o controle, o rodo passeia sozinho, devagar. */
  const vaguear = (tempo: number): void => {
    quadro = requestAnimationFrame(vaguear);
    const controle = navigator.getGamepads?.().some((controle) => controle);
    if (!controle || moveu) return;
    const virada = tempo * PASSEIO_EM_RADIANOS_POR_MS;
    mover(
      window.innerWidth * (0.66 + 0.24 * Math.sin(virada)),
      window.innerHeight * (0.55 + 0.3 * Math.sin(virada * 2.3)),
    );
  };

  return {
    /** Entrando no menu de novo, a sujeira volta. */
    zerar: pintor.zerar,
    comecar(): void {
      moveu = false;
      ultimo = null;
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(vaguear);
    },
    parar(): void {
      cancelAnimationFrame(quadro);
    },
  };
}
