// O desenho da região no mapa: a sujeira que falta, as lojas, os consertos, quem pede e onde se
// está. Passar o mouse (ou o foco) numa loja diz o que falta e a vantagem dela.

import { SLUDGE } from '#configuracao/lodo/lodo';
import { MAP_BOARD } from '#configuracao/painel/mapa';
import { createElement } from '#interface/pecas/escrever-no-html';
import { cellX, cellZ } from '#regras/lodo/lodo-que-conta';
import { residentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import { getLayerRares } from '#regras/raros/raros';
import { type ShopStage, shopStage } from '#regras/reabertura/lojas';
import { hasPerk } from '#regras/reabertura/vantagens-das-lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { type TextKey, t } from '../../../locales/index';

const DEGREES = 180 / Math.PI;
const SPAN = { from: cellX(0), to: cellX(SLUDGE.gridSize - 1) };
const DEPTH = { from: cellZ(0), to: cellZ(SLUDGE.gridSize - 1) };
const shareX = (x: number): number => (x - SPAN.from) / (SPAN.to - SPAN.from);
const shareZ = (z: number): number => (z - DEPTH.from) / (DEPTH.to - DEPTH.from);
const money = (value: number): string => `$${value.toLocaleString('pt-BR')}`;

function place(element: HTMLElement, x: number, z: number): void {
  element.style.left = `${Math.min(97, Math.max(3, shareX(x) * 100))}%`;
  element.style.top = `${Math.min(97, Math.max(3, shareZ(z) * 100))}%`;
}

/** O chão: limpo, com lodo ou fora da região; por cima, os alvos que ainda estão lá. */
function paintGround(canvas: HTMLCanvasElement, state: GameState): void {
  const paint = canvas.getContext('2d');
  if (!paint) return;
  const size = SLUDGE.gridSize;
  const cell = MAP_BOARD.pixels / size;
  const { cells, zones } = state.sludge;
  for (let k = 0; k < cells.length; k++) {
    const outside = (zones[k] ?? -1) < 0 || (zones[k] ?? 0) >= state.areas.length;
    paint.fillStyle = outside
      ? MAP_BOARD.outside
      : (cells[k] ?? 0) > 0
        ? MAP_BOARD.dirty
        : MAP_BOARD.clean;
    paint.fillRect((k % size) * cell, Math.floor(k / size) * cell, cell + 0.5, cell + 0.5);
  }
  paint.fillStyle = MAP_BOARD.target;
  const half = MAP_BOARD.targetPixels / 2;
  for (const target of state.targets) {
    if (target.piecesLeft === 0 || target.kind === 'loose') continue;
    const x = shareX(target.x) * MAP_BOARD.pixels;
    const y = shareZ(target.z) * MAP_BOARD.pixels;
    paint.fillRect(x - half, y - half, MAP_BOARD.targetPixels, MAP_BOARD.targetPixels);
  }
}

function areaName(state: GameState, index: number): string {
  return t(`layer.${dataOf(state).areas[index]?.id}` as TextKey);
}

function shopText(state: GameState, index: number, stage: ShopStage): string {
  if (stage === 'open') return t('map.shopOpen');
  if (stage === 'closed') return t('map.shopClosed', { area: areaName(state, index) });
  if (state.revival.shopPaid[index]) return t('map.shopPaid');
  const price = dataOf(state).shops[index]?.priceDollars ?? 0;
  return t('map.shopFreed', { price: money(price) });
}

function markShops(board: HTMLElement, state: GameState, tip: HTMLElement): void {
  for (const [index, shop] of dataOf(state).shops.entries()) {
    const stage = shopStage(state, index);
    const mark = createElement(board, `mapa-loja ${stage}`, 'button') as HTMLButtonElement;
    mark.type = 'button';
    const name = t(shop.nameKey as TextKey);
    mark.textContent = name;
    place(mark, shop.x, shop.z);
    const show = (): void => {
      tip.replaceChildren();
      createElement(tip, 'mapa-dica-nome', 'b').textContent = name;
      createElement(tip, '', 'span').textContent = shopText(state, index, stage);
      createElement(tip, 'mapa-dica-vantagem', 'span').textContent = t(
        `perk.${shop.perk}` as TextKey,
      );
    };
    mark.addEventListener('mouseenter', show);
    mark.addEventListener('focus', show);
  }
}

function markRepairs(board: HTMLElement, state: GameState): void {
  for (const [index, repair] of dataOf(state).repairs.entries()) {
    const done = state.revival.repaired[index] === true;
    const mark = createElement(board, done ? 'mapa-conserto feito' : 'mapa-conserto', 'span');
    mark.textContent = done ? '✓' : '+';
    mark.title = t(done ? 'map.repairDone' : 'map.repairMissing');
    place(mark, repair.x, repair.z);
  }
}

/** Com a Livraria, cada área diz quantos raros ainda faltam nela. */
function markRares(board: HTMLElement, state: GameState): void {
  if (!hasPerk(state, 'rareMap')) return;
  for (const [index, center] of dataOf(state).areaCenters.entries()) {
    const found = state.raresFound as readonly string[];
    const missing = getLayerRares(index).filter((id) => !found.includes(id)).length;
    if (missing === 0) continue;
    const mark = createElement(board, 'mapa-raros', 'span');
    mark.textContent = t('map.raresLeft', { count: missing });
    place(mark, center[0], center[1]);
  }
}

function markPeople(board: HTMLElement, state: GameState): void {
  const { request } = state.revival;
  const pose =
    request.stage !== 'none' && request.giver ? residentPose(state, request.giver) : null;
  if (pose && request.giver) {
    const mark = createElement(board, 'mapa-pede', 'span');
    mark.textContent = `! ${t(`resident.${request.giver}` as TextKey)}`;
    place(mark, pose.x, pose.z);
  }
  const you = createElement(board, 'mapa-voce', 'span');
  you.title = t('map.here');
  place(you, state.player.x, state.player.z);
  you.style.rotate = `${-state.player.yaw * DEGREES}deg`;
}

function counters(parent: HTMLElement, state: GameState, percent: number): void {
  const data = dataOf(state);
  const done = data.repairs.filter((_, index) => state.revival.repaired[index]).length;
  const open = data.shops.filter((_, index) => state.revival.shopOpen[index]).length;
  const rows: [TextKey, string][] = [
    ['map.cleanLabel', `${percent}%`],
    ['progress.repairs', t('find.count', { done, total: data.repairs.length })],
  ];
  if (data.shops.length > 0) {
    rows.push(['progress.shops', t('find.count', { done: open, total: data.shops.length })]);
  }
  rows.push(['map.requestsDone', String(state.revival.requestsDone)]);
  for (const [label, value] of rows) {
    const box = createElement(parent, 'mapa-conta');
    createElement(box, '', 'b').textContent = value;
    createElement(box, '', 'span').textContent = t(label);
  }
}

export function createMapBoard(parent: HTMLElement) {
  const wrap = createElement(parent, 'mapa-quadro');
  const board = createElement(wrap, 'mapa-desenho');
  const row = createElement(wrap, 'mapa-contas');
  return {
    show(state: GameState, percent: number): void {
      board.replaceChildren();
      row.replaceChildren();
      const canvas = createElement(board, '', 'canvas') as HTMLCanvasElement;
      canvas.width = MAP_BOARD.pixels;
      canvas.height = MAP_BOARD.pixels;
      paintGround(canvas, state);
      const tip = createElement(board, 'mapa-dica');
      markShops(board, state, tip);
      markRepairs(board, state);
      markRares(board, state);
      markPeople(board, state);
      counters(row, state, percent);
    },
  };
}
