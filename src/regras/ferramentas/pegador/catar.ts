// Catar o solto do chão: as mãos vazias e o pegador.

import { HANDS } from '#configuracao/ferramentas/comum/ferramentas';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { atOnceOf, reachOf } from '#regras/ferramentas/comum/gestos';
import { levelOf } from '#regras/ferramentas/comum/marcos-de-nivel';
import { toolTakes } from '#regras/ferramentas/comum/posse-e-troca';
import { collectNearby } from '#regras/lixo/alvos/grade-de-alvos';
import { useByTool } from '#regras/lixo/alvos/usar';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

const candidates: number[] = [];

interface Search {
  reachMeters: number;
  /** Entre estes cossenos do ângulo com o olhar, no chão: 1 é na frente, -1 é atrás. */
  fromDot: number;
  toDot: number;
}

const BEHIND: Search = { reachMeters: MILESTONES.grabber.behindMeters, fromDot: -1, toDot: 0 };
const AHEAD: Search = { reachMeters: HANDS.reachMeters, fromDot: HANDS.minForwardDot, toDot: 1 };

/** O solto mais perto que a ferramenta da mão tira, dentro da busca; -1 se não há. */
function nearestLoose(state: GameState, search: Search): number {
  const { x, z, yaw } = state.player;
  collectNearby(state.targets, x, z, candidates, search.reachMeters);
  let best = -1;
  let bestDistance = search.reachMeters;
  for (const index of candidates) {
    const target = state.targets[index];
    if (target?.kind !== 'loose' || target.piecesLeft === 0) continue;
    const dx = target.x - x;
    const dz = target.z - z;
    const distance = Math.hypot(dx, dz);
    const dot =
      distance < 1e-6 ? search.toDot : (dx * -Math.sin(yaw) + dz * -Math.cos(yaw)) / distance;
    if (distance > bestDistance || dot < search.fromDot || dot > search.toDot) continue;
    if (!toolTakes(state.tools.held, target)) continue;
    best = index;
    bestDistance = distance;
  }
  return best;
}

function takeNearest(
  state: GameState,
  search: Search,
  dtSeconds: number,
  events: GameEvent[],
): boolean {
  const target = state.targets[nearestLoose(state, search)];
  if (!target) return false;
  const left = target.piecesLeft;
  useByTool(state, target, dtSeconds, events);
  return target.piecesLeft < left;
}

/** Mãos vazias: pega um solto à frente. Devolve se pegou algo. */
export const useHands = (state: GameState, dtSeconds: number, events: GameEvent[]): boolean =>
  takeNearest(state, AHEAD, dtSeconds, events);

const underAim: Search = {
  reachMeters: 0,
  fromDot: Math.cos((MILESTONES.grabber.aimDegrees * Math.PI) / 180),
  toDot: 1,
};

/** O pegador: os soltos sob a mira (`ahead`) e, do nível 15 em diante, os de trás. */
export function grabLoose(state: GameState, ahead: boolean, events: GameEvent[]): boolean {
  underAim.reachMeters = reachOf(state);
  const behind = levelOf(state, 'grabber') >= MILESTONES.grabber.behindAt;
  let took = false;
  for (let i = 0; i < atOnceOf(state); i++) {
    if (ahead && takeNearest(state, underAim, 0, events)) took = true;
    if (behind && takeNearest(state, BEHIND, 0, events)) took = true;
  }
  return took;
}
