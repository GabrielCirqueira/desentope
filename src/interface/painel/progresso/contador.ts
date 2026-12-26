import { HUD } from '#configuracao/painel/painel';
import { createElement, createText } from '#interface/pecas/escrever-no-html';
import { formatCount } from '#interface/pecas/formatar';
import type { GameState } from '#regras/partida/estado';
import { getDirtLeft } from '#regras/partida/progresso';
import { t } from '../../../locales/index';

/** As quedas grandes: somam no mesmo texto enquanto ele está na tela. */
function createDrop(parent: HTMLElement) {
  const text = createText(parent, 'solto queda', 'span');
  text.element.hidden = true;
  let total = 0;
  let until = 0;
  return (lost: number, now: number): void => {
    if (lost >= HUD.bigDropPoints) {
      total = now > until ? lost : total + lost;
      until = now + HUD.dropSeconds;
      text.set(t('hud.drop', { value: formatCount(total) }));
    }
    text.element.hidden = now > until;
  };
}

/** A placa da "sujeira restante". Devolve também a caixa, onde a barra da área se prende. */
export function createCounter(parent: HTMLElement) {
  const box = createElement(parent, 'contador');
  const plate = createElement(box, 'contador-placa');
  createElement(plate, '', 'b').textContent = t('hud.dirtLeft');
  createElement(plate, '', 'i');
  const text = createText(plate, '', 'span');
  const drop = createDrop(box);
  let shown = -1;
  let written = -1;
  let target = -1;
  let time = 0;
  let rise = 1;
  return {
    box,
    /** No voo do começo, o número sobe de zero até o valor. */
    setRise(fraction: number): void {
      rise = fraction;
    },
    update(state: GameState): void {
      const left = getDirtLeft(state);
      const now = performance.now() / 1000;
      const dt = now - time;
      time = now;
      drop(target >= 0 ? target - left : 0, now);
      target = left;
      // Partida nova ou carregada: o número pula direto.
      const jumps = shown < 0 || left > shown;
      shown = jumps ? left : shown + (left - shown) * Math.min(1, dt / HUD.counterSeconds);
      const value = Math.round((Math.abs(shown - left) < 1 ? left : shown) * rise);
      if (value === written) return;
      written = value;
      text.set(formatCount(value));
    },
  };
}
