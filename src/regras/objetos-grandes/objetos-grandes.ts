import { TARGET_RADIUS_METERS } from '#configuracao/lixo/espalhamento';
import { TARGET_RULES } from '#configuracao/lixo/tipos-de-alvo';
import { finishTarget, type Power, payWhole, type Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf, type RegionData } from '#regras/regioes/dados-da-regiao';

/** Dano total que solta o objeto: a resistência de cada peça, para todas as peças. */
export function bigTotal(data: RegionData, target: Target): number {
  const area = data.areas[target.area];
  if (!area) return Number.POSITIVE_INFINITY;
  return area.resistance * TARGET_RULES.big.resistanceFactor * area.piecesPerBig;
}

/** De 0 a 1: quanto do objeto grande já cedeu. */
export const bigProgress = (data: RegionData, target: Target): number =>
  target.damage / bigTotal(data, target);

/**
 * Um golpe no objeto grande. O progresso é o dano do próprio alvo: ele só se solta quando chega
 * ao total, e aí paga todas as peças de uma vez. Devolve quantas peças saíram.
 */
export function applyBigDamage(
  state: GameState,
  index: number,
  power: Power,
  events: GameEvent[],
): number {
  const target = state.targets[index];
  const area = dataOf(state).areas[target?.area ?? -1];
  if (target?.kind !== 'big' || !area || target.piecesLeft === 0) return 0;
  events.push({ type: 'targetHit', target: index });
  target.damage += power.strength;
  if (target.damage < bigTotal(dataOf(state), target)) return 0;
  // O dinheiro entra agora, ao soltar, e não quando o objeto termina de voar.
  const pieces = payWhole(state, target, events);
  events.push({ type: 'bigReleased', target: index });
  finishTarget(state, target, events);
  return pieces;
}

const blockers = new WeakMap<readonly Target[], (x: number, z: number) => boolean>();

/**
 * Enquanto preso, o objeto grande é obstáculo (pessoa e soltos varridos não passam por ele).
 * Solto, ele some da lista sem empurrar ninguém.
 */
export function blocksAt(state: GameState): (x: number, z: number) => boolean {
  let blocks = blockers.get(state.targets);
  if (!blocks) {
    const { targets } = state;
    blocks = (x, z) => {
      for (const target of targets) {
        if (target.kind !== 'big' || target.piecesLeft === 0) continue;
        if (Math.hypot(x - target.x, z - target.z) < TARGET_RADIUS_METERS.big) return true;
      }
      return false;
    };
    blockers.set(targets, blocks);
  }
  return blocks;
}
