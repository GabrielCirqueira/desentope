// O mapa da cidade (tópico 185, art/design/telas/Mapa.html): as três regiões, onde se está e como
// ir. "Ir para lá" vale de qualquer lugar; a região fechada diz o que falta para abrir.
import { getRegion, REGIONS, type RegionId } from '#configuracao/regioes/regioes';
import { createElement } from '#interface/pecas/escrever-no-html';
import type { GameState } from '#regras/partida/estado';
import { getCleanPercent } from '#regras/partida/progresso';
import { regionData } from '#regras/regioes/dados-da-regiao';
import { areasDone, areasMissing, gateStage } from '#regras/regioes/regioes';
import { t } from '../../../locales/index';
import '../../estilos/telas/mapa.css';
import { createMapBoard } from '#interface/telas/mapa/desenho-do-mapa';
import '../../estilos/telas/progresso.css';

export interface MapHandlers {
  onGo(region: RegionId): void;
  onAreas(): void;
  onClose(): void;
}

function createButton(parent: HTMLElement, className: string, label: string): HTMLButtonElement {
  const button = createElement(parent, className, 'button') as HTMLButtonElement;
  button.type = 'button';
  button.textContent = label;
  return button;
}

const money = (value: number): string => `$${value.toLocaleString('pt-BR')}`;

/** Quantos consertos e lojas da região já voltaram (a região atual lê o estado vivo). */
function revivalLine(state: GameState, id: RegionId): string {
  const revival = id === state.region ? state.revival : state.regionSlots[id]?.revival;
  const data = regionData(id);
  const repaired = revival?.repaired.filter(Boolean).length ?? 0;
  const parts = [t('map.repairs', { done: repaired, total: data.repairs.length })];
  if (data.shops.length > 0) {
    const open = revival?.shopOpen.filter(Boolean).length ?? 0;
    parts.push(t('map.shops', { done: open, total: data.shops.length }));
  }
  return parts.join(' · ');
}

function fillCard(card: HTMLElement, state: GameState, id: RegionId, handlers: MapHandlers): void {
  const rules = getRegion(id);
  const here = state.region === id;
  const stage = gateStage(state, id);
  createElement(card, 'titulo', 'h2').textContent = t(`region.${id}`);
  if (here) createElement(card, 'mapa-aqui', 'span').textContent = t('map.here');
  const done = areasDone(state, id);
  const percent = here
    ? Math.floor(getCleanPercent(state))
    : Math.floor((done / rules.areaCount) * 100);
  const bar = createElement(createElement(card, 'barra'), '', 'i');
  bar.style.width = `${percent}%`;
  createElement(card, 'mapa-numeros', 'span').textContent = `${done} / ${rules.areaCount}`;
  if (stage === 'enter')
    createElement(card, 'mapa-aviso', 'p').textContent = revivalLine(state, id);
  if (stage !== 'enter') {
    const price = money(rules.open?.moneyDollars ?? 0);
    const missing = areasMissing(state, id);
    const locked = missing === 1 ? 'map.lockedOne' : 'map.locked';
    const text = stage === 'locked' ? t(locked, { count: missing, price }) : t('map.openHere');
    createElement(card, 'mapa-aviso', 'p').textContent = text;
    return;
  }
  const go = createButton(card, 'placa amarela', t(here ? 'map.areas' : 'map.go'));
  go.addEventListener('click', () => (here ? handlers.onAreas() : handlers.onGo(id)));
}

export function createPlazaMap(parent: HTMLElement, handlers: MapHandlers) {
  const screen = createElement(parent, 'screen mapa-screen');
  screen.hidden = true;
  createElement(screen, 'titulo', 'h1').textContent = t('map.title');
  const close = createButton(screen, 'placa fixa centro screen-back', t('map.close'));
  close.addEventListener('click', handlers.onClose);
  const board = createMapBoard(screen);
  const row = createElement(screen, 'mapa-cartoes');
  return {
    show(state: GameState): void {
      board.show(state, Math.floor(getCleanPercent(state)));
      row.replaceChildren();
      for (const { id } of REGIONS)
        fillCard(createElement(row, 'mapa-cartao'), state, id, handlers);
      screen.hidden = false;
      close.focus();
    },
    hide(): void {
      screen.hidden = true;
    },
  };
}
