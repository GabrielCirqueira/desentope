// Uma tela só, com três abas (art/design/telas/Progresso.html).
import type { AchievementCode } from '#configuracao/conquistas/conquistas';
import type { LayerId } from '#configuracao/lixo/resistencia';
import { RARES } from '#configuracao/raros/raros';
import { createElement } from '#interface/pecas/escrever-no-html';
import { formatCount, formatTime } from '#interface/pecas/formatar';
import { getAreaPercent, getTotalPieces } from '#regras/lixo/areas/areas';
import type { GameState } from '#regras/partida/estado';
import { getCleanPercent, getDirtLeft, getRemainingPieces } from '#regras/partida/progresso';
import { getLayerRares } from '#regras/raros/raros';
import { t } from '../../../locales/index';
import '../../estilos/telas/progresso.css';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export interface AchievementItem {
  code: AchievementCode;
  done: boolean;
  /** Quanto já se andou, de 0 a 1. */
  share: number;
}

export type ProgressTab = 'areas' | 'rares' | 'achievements';
const TABS: readonly ProgressTab[] = ['areas', 'rares', 'achievements'];

const CHECK =
  '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="#17479E"/><path d="m9.5 17.5 5 5 10-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const image = (parent: HTMLElement, source: string): void => {
  const element = createElement(parent, '', 'img') as HTMLImageElement;
  element.src = source;
  element.alt = '';
};

const bar = (parent: HTMLElement, percent: number): void => {
  createElement(createElement(parent, 'barra'), '', 'i').style.width = `${percent}%`;
};

const found = (state: GameState, rares: readonly string[]): number =>
  rares.filter((id) => (state.raresFound as readonly string[]).includes(id)).length;

function drawAreas(body: HTMLElement, state: GameState): void {
  const grid = createElement(body, 'progress-areas');
  for (const [index, { id }] of dataOf(state).areas.entries()) {
    const percent = getAreaPercent(state, index);
    const card = createElement(grid, percent > 0 ? 'progress-area' : 'progress-area off');
    image(card, `/icons/3d/areas/${id}.webp`);
    const column = createElement(card, 'progress-area-text');
    const head = createElement(column, 'progress-area-name');
    createElement(head, '', 'span').textContent = t(`layer.${id as LayerId}`);
    createElement(head, '', 'span').textContent = t('hud.percent', { percent });
    bar(column, percent);
    const rares = getLayerRares(index);
    createElement(column, 'progress-area-rares').textContent = t('progress.areaRares', {
      found: found(state, rares),
      total: rares.length,
    });
  }
}

function drawRares(body: HTMLElement, state: GameState): void {
  const grid = createElement(body, 'progress-rares');
  for (const { id } of RARES) {
    const has = state.raresFound.includes(id);
    const card = createElement(grid, has ? 'progress-rare' : 'progress-rare off');
    image(card, `/icons/3d/${has ? 'rares' : 'rares-locked'}/${id}.webp`);
    createElement(card, '', 'span').textContent = has ? t(`rare.${id}`) : t('progress.missing');
  }
  createElement(body, 'progress-note', 'p').textContent = t('progress.rareHelp');
}

function drawAchievements(body: HTMLElement, items: readonly AchievementItem[]): void {
  const grid = createElement(body, 'progress-achievements');
  for (const { code, done, share } of items) {
    const row = createElement(grid, done ? 'progress-achievement' : 'progress-achievement off');
    createElement(row, 'progress-achievement-name').textContent = t(`achievement.${code}`);
    if (done) row.insertAdjacentHTML('beforeend', CHECK);
    else bar(createElement(row, 'progress-achievement-bar'), Math.floor(share * 100));
  }
}

/** O painel azul da esquerda, com os números da partida. */
function drawSummary(side: HTMLElement, state: GameState): void {
  side.replaceChildren();
  const percent = Math.floor(getCleanPercent(state));
  createElement(side, 'progress-label').textContent = t('progress.clean');
  createElement(side, 'progress-percent').textContent = t('hud.percent', { percent });
  bar(side, percent);
  const dirt = createElement(side, 'progress-dirt');
  createElement(dirt, '', 'span').textContent = t('hud.dirtLeft');
  createElement(dirt, '', 'b').textContent = formatCount(getDirtLeft(state));
  const list = createElement(side, 'progress-numbers', 'dl');
  const clean = state.areas.filter((area) => area.done).length;
  const rows = [
    ['progress.time', formatTime(state.playSeconds)],
    ['progress.pieces', formatCount(getTotalPieces() - getRemainingPieces(state))],
    ['progress.areas', t('find.count', { done: clean, total: dataOf(state).areas.length })],
    ['progress.rares', t('find.count', { done: state.raresFound.length, total: RARES.length })],
    [
      'progress.repairs',
      t('find.count', {
        done: state.revival.repaired.filter(Boolean).length,
        total: dataOf(state).repairs.length,
      }),
    ],
    [
      'progress.shops',
      t('find.count', {
        done: state.revival.shopOpen.filter(Boolean).length,
        total: dataOf(state).shops.length,
      }),
    ],
  ] as const;
  for (const [label, value] of rows) {
    createElement(list, '', 'dt').textContent = t(label);
    createElement(list, '', 'dd').textContent = value;
  }
}

function createTabs(screen: HTMLElement, onPick: (tab: ProgressTab) => void) {
  const row = createElement(screen, 'progress-tabs');
  return TABS.map((tab) => {
    const button = createElement(row, 'aba', 'button') as HTMLButtonElement;
    button.type = 'button';
    button.addEventListener('click', () => onPick(tab));
    return { tab, button };
  });
}

/** O título de um lado e o Voltar do outro. */
function createHeader(screen: HTMLElement, onClose: () => void): HTMLButtonElement {
  createElement(screen, 'titulo screen-title', 'h1').textContent = t('menu.progress');
  const back = createElement(
    screen,
    'placa fixa centro screen-back',
    'button',
  ) as HTMLButtonElement;
  back.type = 'button';
  createElement(back, '', 'span').textContent = t('screen.back');
  back.addEventListener('click', onClose);
  return back;
}

export function createProgress(parent: HTMLElement, onClose: () => void) {
  const screen = createElement(parent, 'screen progress-screen');
  screen.hidden = true;
  const back = createHeader(screen, onClose);
  const side = createElement(screen, 'progress-side');
  let shown: { state: GameState; items: readonly AchievementItem[] } | null = null;
  const tabs = createTabs(screen, (tab) => pick(tab));
  const body = createElement(screen, 'quadro com-abas progress-body');

  const pick = (tab: ProgressTab): void => {
    if (!shown) return;
    const { state, items } = shown;
    body.replaceChildren();
    if (tab === 'areas') drawAreas(body, state);
    if (tab === 'rares') drawRares(body, state);
    if (tab === 'achievements') drawAchievements(body, items);
    for (const item of tabs) item.button.setAttribute('aria-selected', String(item.tab === tab));
    const done = items.filter((item) => item.done).length;
    const labels: Record<ProgressTab, string> = {
      areas: t('progress.tabAreas'),
      rares: t('progress.tabRares', { done: state.raresFound.length, total: RARES.length }),
      achievements: t('progress.tabAchievements', { done, total: items.length }),
    };
    for (const item of tabs) item.button.textContent = labels[item.tab];
  };

  return {
    pick,
    show(state: GameState, items: readonly AchievementItem[], tab: ProgressTab): void {
      shown = { state, items };
      drawSummary(side, state);
      pick(tab);
      screen.hidden = false;
      back.focus();
    },
    hide(): void {
      screen.hidden = true;
    },
  };
}
