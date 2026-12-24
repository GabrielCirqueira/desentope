import { RARES } from '../../config/rares';
import { t } from '../../locales';
import { getRunSummary } from '../../sim/run-summary';
import type { GameState } from '../../sim/state';
import { formatTime } from '../format';
import { createPanel } from './panel';

export interface ResultHandlers {
  onWalk(): void;
  onNewGame(): void;
  onMenu(): void;
}

/** O melhor tempo, e se foi esta partida que o fez. */
export interface BestRecord {
  bestSeconds: number | null;
  isNew: boolean;
}

function getLines(state: GameState, { bestSeconds, isNew }: BestRecord): string[] {
  const summary = getRunSummary(state);
  const { slowest } = summary;
  const best = bestSeconds === null ? '' : t('result.best', { time: formatTime(bestSeconds) });
  return [
    t('result.time', { time: formatTime(summary.seconds) }),
    isNew ? t('result.record') : best,
    t('result.upgrades', { count: summary.upgrades }),
    t('result.trips', { count: summary.trips }),
    t('result.rares', { found: summary.rares, total: RARES.length }),
    t('result.piles', { count: summary.piles }),
    t('result.walked', { meters: Math.round(summary.walkedMeters) }),
    summary.favorite ? t('result.favorite', { activity: t(`activity.${summary.favorite}`) }) : '',
    slowest
      ? t('result.slowest', {
          layer: t(`layer.${slowest.layer}`),
          time: formatTime(slowest.seconds),
        })
      : '',
  ];
}

/** Duas imagens uma sobre a outra; o risco no meio se arrasta. */
function createCompare(parent: HTMLElement) {
  const box = document.createElement('div');
  box.className = 'compare';
  const image = (name: string, alt: string): HTMLImageElement => {
    const element = document.createElement('img');
    element.className = `compare-${name}`;
    element.alt = alt;
    box.append(element);
    return element;
  };
  const after = image('after', t('result.after'));
  const before = image('before', t('result.before'));
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.className = 'compare-slider';
  slider.setAttribute('aria-label', t('result.drag'));
  const cut = (): void => box.style.setProperty('--cut', `${slider.value}%`);
  slider.addEventListener('input', cut);
  box.append(slider);
  parent.append(box);
  return (images: { before: string; after: string }): void => {
    before.src = images.before;
    after.src = images.after;
    slider.value = '50';
    cut();
  };
}

export function createResult(parent: HTMLElement, handlers: ResultHandlers) {
  const panel = createPanel(parent, 'result', t('result.title'));
  // O nome do jogo fica na tela: a foto do resultado diz de onde veio.
  panel.addText('screen-info result-game', t('game.title'));
  const compare = createCompare(panel.body);
  // Uma linha por item de `getLines`: com menos, as últimas somem caladas.
  const lines = Array.from({ length: 9 }, () => panel.addText('screen-info'));
  panel.addText('screen-note', t('result.clock'));
  panel.addButton(t('result.walk'), handlers.onWalk);
  panel.addButton(t('menu.newGame'), handlers.onNewGame);
  panel.addButton(t('menu.back'), handlers.onMenu);
  return {
    hide: panel.hide,
    show(state: GameState, record: BestRecord, images: { before: string; after: string }): void {
      compare(images);
      for (const [index, text] of getLines(state, record).entries()) {
        const line = lines[index];
        if (!line) continue;
        line.textContent = text;
        line.hidden = text === '';
      }
      panel.show();
    },
  };
}
