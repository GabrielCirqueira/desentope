import { CAMERA } from '#configuracao/jogador/camera';
import { AIM } from '#configuracao/jogador/pontos-de-uso';
import { LAYERS } from '#configuracao/lixo/resistencia';
import { RARE, RARES, type RareId } from '#configuracao/raros/raros';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { randomAt } from '#regras/partida/sorteio';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import {
  announceRegionCoins,
  collectRegionCoinInReach,
  getVisibleRegionCoins,
  pendingRegionCoinsIn,
  type VisibleRareItem,
} from '#regras/regioes/moedas-antigas';

/** Os raros de uma área, na ordem da prateleira. */
export function getLayerRares(layerIndex: number): RareId[] {
  const layer = LAYERS[layerIndex]?.id;
  return RARES.filter((rare) => rare.layer === layer).map((rare) => rare.id);
}

interface Hideout {
  index: number;
  /** Peças que o esconderijo tinha no começo: o monte entrega o raro na metade. */
  pieces: number;
}

const hideouts = new WeakMap<readonly Target[], Map<RareId, Hideout>>();

/** Sorteia, entre os alvos de um tipo da área, o que esconde o raro. */
function drawFrom(
  state: GameState,
  kinds: Target['kind'][],
  area: number,
  salt: number,
): Target | undefined {
  const pool = state.targets.filter((t) => t.area === area && kinds.includes(t.kind));
  return pool[Math.floor(randomAt(state.seed, salt) * pool.length)];
}

/**
 * Cada área esconde 3 raros: dentro de um monte, embaixo de um objeto grande (ou de uma sujeira,
 * onde não há grande) e dentro do ralo. Os pontos saem da semente.
 */
function hideoutsOf(state: GameState): Map<RareId, Hideout> {
  const cached = hideouts.get(state.targets);
  if (cached) return cached;
  const map = new Map<RareId, Hideout>();
  for (const [area, rules] of dataOf(state).areas.entries()) {
    const ids = getLayerRares(area);
    const slots: Array<Target | undefined> = [
      drawFrom(state, ['pile'], area, area * RARE.perLayer),
      drawFrom(state, rules.bigCount > 0 ? ['big'] : ['dirt'], area, area * RARE.perLayer + 1),
      drawFrom(state, ['drain'], area, area * RARE.perLayer + 2),
    ];
    for (const [slot, target] of slots.entries()) {
      const id = ids[slot];
      if (id && target) map.set(id, { index: target.index, pieces: target.piecesLeft });
    }
  }
  hideouts.set(state.targets, map);
  return map;
}

/** Em que alvo o raro está escondido. */
export function getRareHideout(state: GameState, id: RareId): Target | undefined {
  const hideout = hideoutsOf(state).get(id);
  return hideout ? state.targets[hideout.index] : undefined;
}

/** O raro já apareceu? O monte entrega na metade; os outros, quando acabam. */
function isRevealed(state: GameState, id: RareId): boolean {
  const hideout = hideoutsOf(state).get(id);
  const target = hideout ? state.targets[hideout.index] : undefined;
  if (!hideout || !target) return false;
  if (target.kind === 'pile') return target.piecesLeft * 2 <= hideout.pieces;
  return target.piecesLeft === 0;
}

/** Os que já apareceram e esperam a coleta (os 24 raros existem só na praça). */
export function getVisibleRares(state: GameState): RareId[] {
  if (state.region !== 'plaza') return [];
  return RARES.filter(({ id }) => !state.raresFound.includes(id) && isRevealed(state, id)).map(
    ({ id }) => id,
  );
}

/** Raros da praça ou moedas antigas da região que já apareceram e esperam a coleta. */
export function getVisibleRareItems(state: GameState): VisibleRareItem[] {
  if (state.region !== 'plaza') return getVisibleRegionCoins(state);
  const out: VisibleRareItem[] = [];
  for (const id of getVisibleRares(state)) {
    const target = getRareHideout(state, id);
    if (target) out.push({ key: id, id, area: target.area, target });
  }
  return out;
}

/** Quantos raros visíveis esperam na área. Enquanto houver, a área não termina. */
export function pendingRaresIn(state: GameState, area: number): number {
  if (state.region !== 'plaza') return pendingRegionCoinsIn(state, area);
  return getLayerRares(area).filter((id) => getVisibleRares(state).includes(id)).length;
}

export function getRareReward(layerIndex: number): number {
  const layer = LAYERS[layerIndex];
  if (!layer) return 0;
  const layerValue = layer.pieces * layer.moneyPerPiece;
  return Math.max(1, Math.round(layerValue * RARE.valueShare));
}

/** Avisa os que acabaram de aparecer, uma vez cada. */
export function announceRares(state: GameState, events: GameEvent[]): void {
  if (state.region !== 'plaza') {
    announceRegionCoins(state, events);
    return;
  }
  for (const id of getVisibleRares(state)) {
    if (state.raresAnnounced.includes(id)) continue;
    state.raresAnnounced.push(id);
    events.push({ type: 'rareRevealed', id });
  }
}

/** O raro visível que a pessoa olha, ao alcance do braço; ou undefined. */
function rareInReach(state: GameState): RareId | undefined {
  const { player } = state;
  const lookX = -Math.sin(player.yaw);
  const lookZ = -Math.cos(player.yaw);
  const cos = Math.cos((AIM.coneDegrees * 2 * Math.PI) / 180);
  for (const id of getVisibleRares(state)) {
    const target = getRareHideout(state, id);
    if (!target) continue;
    const dx = target.x - player.x;
    const dz = target.z - player.z;
    const distance = Math.hypot(dx, dz);
    if (distance > AIM.reachMeters) continue;
    if (distance < 0.5 || (dx * lookX + dz * lookZ) / distance >= cos) return id;
  }
  return undefined;
}

/** Paga na hora, sem ocupar a mochila, o raro que a pessoa olha. Verdadeiro se pegou um. */
export function collectRareInReach(state: GameState, events: GameEvent[]): boolean {
  if (state.region !== 'plaza') return collectRegionCoinInReach(state, events);
  const id = rareInReach(state);
  const target = id ? getRareHideout(state, id) : undefined;
  if (!id || !target) return false;
  const money = getRareReward(target.area);
  state.money += money;
  state.raresFound.push(id);
  events.push({ type: 'rareCollected', id, money });
  return true;
}

/** A altura em que o raro flutua, acima do chão do esconderijo. */
export const RARE_FLOAT_METERS = CAMERA.eyeHeightMeters * 0.6;
