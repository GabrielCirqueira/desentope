// Ao lado da mira: a barrinha da pá, com a faixa clara onde vale soltar.

import { createElement } from '#interface/pecas/escrever-no-html';
import { levelOf, shovelBand } from '#regras/ferramentas/comum/marcos-de-nivel';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import '../../estilos/painel/barrinha-da-pa.css';

const percent = (share: number): string => `${Math.round(share * 100)}%`;
/** Quanto a cor de acertou ou errou fica depois de soltar. */
const RESULT_SECONDS = 0.45;

export function createShovelGauge(parent: HTMLElement) {
  const box = createElement(parent, 'barra-pa');
  const good = createElement(box, 'zona', 'i');
  const fill = createElement(box, 'carga', 'b');
  box.hidden = true;
  let resultUntil = 0;
  return {
    react(event: GameEvent): void {
      if (event.type !== 'shovelThrown') return;
      resultUntil = performance.now() + RESULT_SECONDS * 1000;
      box.dataset.resultado = event.quality;
      fill.style.height = percent(event.charge);
    },
    update(state: GameState): void {
      const { shovelCharge } = state.gesture;
      const showing = performance.now() < resultUntil;
      box.hidden = state.tools.held !== 'shovel' || (shovelCharge === 0 && !showing);
      if (shovelCharge === 0) return;
      delete box.dataset.resultado;
      const { from, to } = shovelBand(levelOf(state, 'shovel'));
      good.style.bottom = percent(from);
      good.style.height = percent(to - from);
      const inside = shovelCharge >= from && shovelCharge <= to;
      box.classList.toggle('na-faixa', inside);
      fill.style.height = percent(shovelCharge);
    },
  };
}
