// A mira muda de forma: ponto, anel da força, mochila cheia ou cadeado.
import { FINALE } from '#configuracao/final/cena-final';
import { CART } from '#configuracao/jogador/pontos-de-uso';
import { REPAIR } from '#configuracao/reabertura/consertos';
import { SHOP } from '#configuracao/reabertura/lojas';
import { PORTAL } from '#configuracao/regioes/regioes';
import { createElement } from '#interface/pecas/escrever-no-html';
import { rakeCount, rakeLimit } from '#regras/ferramentas/rastelo/rastelo';
import { getTargetHint } from '#regras/lixo/alvos/alvo-na-mira';
import { bigProgress } from '#regras/objetos-grandes/objetos-grandes';
import type { GameState } from '#regras/partida/estado';
import '../../estilos/painel/mira.css';
import { dataOf } from '#regras/regioes/dados-da-regiao';

// Muda só quando o anel anda este tanto (de 0 a 100): escrever a cada quadro custa caro.
const RING_STEP = 1;

// Desenhos de art/design/telas/HudPecas.html.
const SHAPES = `<svg viewBox="0 0 160 160" aria-hidden="true">
<g class="anel"><circle cx="80" cy="80" r="58" fill="none" stroke="#14264D" stroke-width="22"/>
<circle cx="80" cy="80" r="58" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="12"/>
<circle class="forca" cx="80" cy="80" r="58" fill="none" stroke-width="12" pathLength="100" transform="rotate(-90 80 80)"/></g>
<circle class="ponto" cx="80" cy="80" r="8" fill="#fff" stroke="#14264D" stroke-width="5"/>
<g class="cheia" transform="translate(46 40)"><rect x="12" y="16" width="48" height="50" rx="12" fill="#D32F2F" stroke="#14264D" stroke-width="6"/>
<path d="M25 16v-5a11 11 0 0 1 22 0v5" fill="none" stroke="#14264D" stroke-width="6"/>
<path d="M36 29v15" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="36" cy="55" r="4" fill="#fff"/></g>
<g class="cadeado" transform="translate(46 40)"><rect x="8" y="34" width="52" height="42" rx="9" fill="#fff" stroke="#14264D" stroke-width="6"/>
<path d="M19 34V23a15 15 0 0 1 30 0v11" fill="none" stroke="#14264D" stroke-width="7"/></g>
<g class="xis"><path d="M62 62l36 36M98 62l-36 36" stroke="#14264D" stroke-width="18" stroke-linecap="round"/>
<path d="M62 62l36 36M98 62l-36 36" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g></svg>`;

type Shape = 'ponto' | 'cheia' | 'cadeado' | 'xis' | 'nada';

function pickShape(state: GameState): Shape {
  if (state.finale.stage === 'draining') return 'nada';
  const hint = getTargetHint(state);
  if (hint.kind === 'full') return 'cheia';
  if (hint.kind === 'far') return 'xis';
  const locked = hint.kind === 'locked' || hint.kind === 'areaLocked';
  return locked || (hint.kind === 'wrong' && !hint.owned) ? 'cadeado' : 'ponto';
}

/** Quanto o que se segura já cedeu, de 0 a 100. */
/** Segurar E para consertar, reabrir uma loja ou abrir um portão: o anel enche com o tempo. */
function holdProgress(state: GameState): number {
  if (state.cart.recallSeconds > 0) {
    return (state.cart.recallSeconds / CART.recallSeconds) * 100;
  }
  const { holdKind, holdSeconds, holdIndex, shopPlanks } = state.revival;
  if (holdSeconds <= 0) return 0;
  if (holdKind === 'gate') return (holdSeconds / PORTAL.holdSeconds) * 100;
  if (holdKind === 'repair') return (holdSeconds / REPAIR.holdSeconds) * 100;
  if (holdKind !== 'shop') return 0;
  const need = (shopPlanks[holdIndex] ?? 0) < SHOP.planks ? SHOP.plankSeconds : SHOP.shutterSeconds;
  return (holdSeconds / need) * 100;
}

function pickProgress(state: GameState): number {
  if (state.finale.stage === 'plug') return (state.finale.seconds / FINALE.holdSeconds) * 100;
  const { seconds, pieces, total } = state.selling;
  // Já segurando, um fio de anel aparece antes de a primeira peça cair.
  if (seconds > 0) return Math.max(RING_STEP, (pieces / total) * 100);
  const raked = rakeCount(state);
  if (raked > 0) return (raked / rakeLimit(state)) * 100;
  const hold = holdProgress(state);
  if (hold > 0) return hold;
  if (getTargetHint(state).kind !== 'use') return 0;
  const target = state.targets[state.aimTarget];
  if (!target) return 0;
  if (target.kind === 'big') return bigProgress(dataOf(state), target) * 100;
  return (1 - target.piecesLeft / target.pieces) * 100;
}

export function createCrosshair(parent: HTMLElement) {
  const box = createElement(parent, 'mira');
  box.innerHTML = SHAPES;
  const ring = box.querySelector<SVGElement>('.forca');
  let shape: Shape | '' = '';
  let filled = -1;
  return {
    update(state: GameState): void {
      const next = pickShape(state);
      if (next !== shape) {
        shape = next;
        box.dataset.forma = next;
      }
      const progress = Math.min(100, Math.max(0, pickProgress(state)));
      if (Math.abs(progress - filled) < RING_STEP && progress > 0 === filled > 0) return;
      filled = progress;
      box.classList.toggle('com-anel', progress > 0);
      box.classList.toggle('ralo', state.targets[state.aimTarget]?.kind === 'drain');
      if (ring) ring.style.strokeDasharray = `${progress} 100`;
    },
  };
}
