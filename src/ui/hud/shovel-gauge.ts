// Ao lado da mira: a barrinha da pá, com a faixa clara onde vale soltar.
import { GESTURES } from '../../config/tools';
import type { GameEvent } from '../../sim/events';
import type { GameState } from '../../sim/state';
import { createElement } from './dom';
import '../styles/shovel-gauge.css';

const percent = (share: number): string => `${Math.round(share * 100)}%`;
/** Quanto a cor de acertou ou errou fica depois de soltar. */
const RESULT_SECONDS = 0.45;

export function createShovelGauge(parent: HTMLElement) {
  const box = createElement(parent, 'barra-pa');
  const good = createElement(box, 'zona', 'i');
  const fill = createElement(box, 'carga', 'b');
  const { goodFrom, goodTo } = GESTURES.shovel;
  good.style.bottom = percent(goodFrom);
  good.style.height = percent(goodTo - goodFrom);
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
      const inside = shovelCharge >= goodFrom && shovelCharge <= goodTo;
      box.classList.toggle('na-faixa', inside);
      fill.style.height = percent(shovelCharge);
    },
  };
}
