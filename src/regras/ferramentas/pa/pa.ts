// A pá: segurar enche, soltar joga. Do nível 15 em diante, cheia, ela arremessa direto na caçamba.

import { GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { TARGET_RULES } from '#configuracao/lixo/tipos-de-alvo';
import { shovelFactor } from '#regras/ferramentas/comum/gestos';
import { atLevel, levelOf } from '#regras/ferramentas/comum/marcos-de-nivel';
import { toolTakes } from '#regras/ferramentas/comum/posse-e-troca';
import type { Target } from '#regras/lixo/alvos/alvos';
import { useOnce } from '#regras/lixo/alvos/usar';
import { areasToUnlock } from '#regras/lixo/areas/area-presa';
import { finaleBusy, type GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf, type Station } from '#regras/regioes/dados-da-regiao';

/** A caçamba para onde a pessoa olha, até onde a pá arremessa. */
export function dumpsterInAim(state: GameState): Station | null {
  const { player } = state;
  const { tossMeters, tossDegrees } = MILESTONES.shovel;
  for (const spot of dataOf(state).stations) {
    if (spot.kind !== 'dumpster') continue;
    const dx = spot.x - player.x;
    const dz = spot.z - player.z;
    const meters = Math.hypot(dx, dz);
    const ahead = (dx * -Math.sin(player.yaw) + dz * -Math.cos(player.yaw)) / (meters || 1);
    if (meters <= tossMeters && ahead >= Math.cos((tossDegrees * Math.PI) / 180)) return spot;
  }
  return null;
}

/** Com a pá carregada, dá para virar: a carga fica guardada até soltar (nível 15). */
export const carriesLoad = (state: GameState): boolean =>
  state.tools.held === 'shovel' &&
  state.gesture.shovelCharge > 0 &&
  levelOf(state, 'shovel') >= MILESTONES.shovel.tossAt;

/** A força que tira no mínimo a parte do monte que o nível promete. */
function leastForPile(state: GameState, target: Target | undefined): number {
  const area = dataOf(state).areas[target?.area ?? -1];
  if (target?.kind !== 'pile' || !area) return 0;
  const share = atLevel(MILESTONES.shovel.pileShare, levelOf(state, 'shovel'));
  return Math.ceil(target.pieces * share) * area.resistance * TARGET_RULES.pile.resistanceFactor;
}

function throwShovel(
  state: GameState,
  target: Target | undefined,
  full: boolean,
  events: GameEvent[],
): void {
  const charge = state.gesture.shovelCharge;
  const factor = full ? GESTURES.shovel.autoFactor : shovelFactor(charge, levelOf(state, 'shovel'));
  const quality = full ? 'auto' : factor === GESTURES.shovel.goodFactor ? 'good' : 'miss';
  const good = quality === 'good';
  const before = target?.piecesLeft ?? 0;
  const tosses = good && levelOf(state, 'shovel') >= MILESTONES.shovel.tossAt;
  const dumpster = tosses ? dumpsterInAim(state) : null;
  const least = good ? leastForPile(state, target) : 0;
  useOnce(state, target, events, { factor, least, toDumpster: dumpster !== null });
  // Ferramenta errada ou área presa: a pá bate seco e não joga torrão.
  if (target && (!toolTakes('shovel', target) || areasToUnlock(state, target) > 0)) return;
  const pieces = before - (target?.piecesLeft ?? 0);
  events.push({ type: 'shovelThrown', quality, charge, pieces, dumpster });
}

/** Segurar enche; soltar joga. Encheu e continua segurando, joga sozinha com o valor normal. */
export function updateShovel(
  state: GameState,
  held: boolean,
  dt: number,
  events: GameEvent[],
): void {
  const { gesture } = state;
  const aimed = state.targets[state.aimTarget];
  const turned = carriesLoad(state) && aimed?.index !== gesture.shovelTarget;
  if (turned && held && !finaleBusy(state)) return;
  const target = turned ? state.targets[gesture.shovelTarget] : aimed;
  const ready = held && target !== undefined && !finaleBusy(state);
  if (ready) {
    gesture.shovelTarget = target.index;
    gesture.shovelCharge = Math.min(1, gesture.shovelCharge + dt / GESTURES.shovel.chargeSeconds);
  }
  const full = gesture.shovelCharge >= 1;
  if (ready && !full) return;
  if (gesture.shovelCharge > 0) throwShovel(state, target, full, events);
  gesture.shovelCharge = 0;
}
