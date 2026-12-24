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

export function createResult(parent: HTMLElement, handlers: ResultHandlers) {
  const panel = createPanel(parent, 'result', t('result.title'));
  // O nome do jogo fica na tela: a foto do resultado diz de onde veio.
  panel.addText('screen-info result-game', t('game.title'));
  const lines = Array.from({ length: 6 }, () => panel.addText('screen-info'));
  panel.addText('screen-note', t('result.clock'));
  panel.addButton(t('result.walk'), handlers.onWalk);
  panel.addButton(t('menu.newGame'), handlers.onNewGame);
  panel.addButton(t('menu.back'), handlers.onMenu);
  return {
    hide: panel.hide,
    show(state: GameState, record: BestRecord): void {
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
