// Cidade limpa: o antes e depois de cada região e os números (art/design/telas/Final.html).
import { RARES } from '#configuracao/raros/raros';
import type { RegionId } from '#configuracao/regioes/regioes';
import { createElement } from '#interface/pecas/escrever-no-html';
import { formatCount, formatDuration } from '#interface/pecas/formatar';
import { getCitySummary } from '#regras/conquistas/resumo-da-partida';
import type { GameState } from '#regras/partida/estado';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/telas/moldura.css';
import '../../estilos/telas/final.css';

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

type Stat = readonly [value: string, label: TextKey];

function getStats(state: GameState, { isNew }: BestRecord): readonly Stat[] {
  const summary = getCitySummary(state);
  return [
    [formatDuration(summary.seconds), isNew ? 'result.timeRecord' : 'result.time'],
    [t('result.squareMeters', { value: formatCount(summary.sludgeSquareMeters) }), 'result.sludge'],
    [formatCount(summary.pieces), 'result.pieces'],
    [formatCount(summary.requests), 'result.requests'],
    [formatCount(summary.coins), 'result.coins'],
    [t('find.count', { done: summary.rares, total: RARES.length }), 'result.rares'],
  ];
}

export interface RegionPhotos {
  region: RegionId;
  images: { before: string; after: string };
}

/** Os três pares, pequenos: tocar em um põe o dele no fundo, com o rodo. */
function createPairs(screen: HTMLElement, pick: (images: RegionPhotos['images']) => void) {
  const row = createElement(screen, 'result-pairs');
  return (pairs: readonly RegionPhotos[]): void => {
    row.replaceChildren();
    for (const { region, images } of pairs) {
      const button = createElement(row, 'result-pair', 'button') as HTMLButtonElement;
      button.type = 'button';
      for (const [source, label] of [
        [images.before, 'result.before'],
        [images.after, 'result.after'],
      ] as const) {
        const image = createElement(button, '', 'img') as HTMLImageElement;
        image.src = source;
        image.alt = t(label);
      }
      createElement(button, '', 'span').textContent = t(`region.${region}`);
      button.addEventListener('click', () => pick(images));
    }
  };
}

/** As duas fotos, o rodo no lugar do corte e o controle invisível por cima. */
function createCompare(screen: HTMLElement) {
  const image = (parent: HTMLElement, className: string, alt: string): HTMLImageElement => {
    const element = createElement(parent, className, 'img') as HTMLImageElement;
    element.alt = alt;
    return element;
  };
  const after = image(screen, 'result-photo', t('result.after'));
  const before = image(createElement(screen, 'result-dirty'), 'result-photo', t('result.before'));
  image(screen, 'result-squeegee', '').src = '/ui/rodo.webp';
  createElement(screen, 'result-hint', 'span').textContent = t('result.drag');
  const slider = createElement(screen, 'result-slider', 'input') as HTMLInputElement;
  slider.type = 'range';
  slider.setAttribute('aria-label', t('result.drag'));
  const cut = (): void => screen.style.setProperty('--cut', `${slider.value}%`);
  slider.addEventListener('input', cut);
  return (images: { before: string; after: string }): void => {
    before.src = images.before;
    after.src = images.after;
    slider.value = '50';
    cut();
  };
}

function createButtons(card: HTMLElement, handlers: ResultHandlers): HTMLButtonElement {
  const row = createElement(card, 'result-buttons');
  const add = (style: string, label: TextKey, onClick: () => void): HTMLButtonElement => {
    const button = createElement(row, `placa fixa centro ${style}`, 'button') as HTMLButtonElement;
    button.type = 'button';
    createElement(button, '', 'span').textContent = t(label);
    button.addEventListener('click', onClick);
    return button;
  };
  const walk = add('amarela result-walk', 'result.walk', handlers.onWalk);
  add('result-new', 'menu.newGame', handlers.onNewGame);
  add('result-menu', 'result.menu', handlers.onMenu);
  return walk;
}

export function createResult(parent: HTMLElement, handlers: ResultHandlers) {
  const screen = createElement(parent, 'screen result-screen');
  screen.hidden = true;
  const compare = createCompare(screen);
  const pairs = createPairs(screen, compare);
  const title = createElement(screen, 'titulo result-title', 'h1');
  const thanks = createElement(screen, 'result-thanks', 'p');
  const card = createElement(screen, 'quadro result-card');
  const list = createElement(card, 'result-stats', 'dl');
  const walk = createButtons(card, handlers);
  return {
    photos(all: readonly RegionPhotos[]): void {
      pairs(all);
    },
    show(state: GameState, record: BestRecord, images: { before: string; after: string }): void {
      compare(images);
      title.textContent = t(state.cityPerfect ? 'result.titlePerfect' : 'result.titleCity');
      thanks.textContent = state.cityPerfect ? t('result.thanks') : '';
      thanks.hidden = !state.cityPerfect;
      list.replaceChildren();
      for (const [value, label] of getStats(state, record)) {
        const item = createElement(list, '');
        createElement(item, '', 'dt').textContent = t(label);
        createElement(item, '', 'dd').textContent = value;
      }
      screen.hidden = false;
      walk.focus();
    },
    hide(): void {
      screen.hidden = true;
    },
  };
}
