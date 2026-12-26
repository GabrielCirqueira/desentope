// O que a cabeça da ferramenta encontra no caminho: o solto vai para a mochila e a mancha sai.
import { PICK_UP } from '#configuracao/lixo/soltos';
import { PILE } from '#configuracao/lixo/tipos-de-alvo';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { cartRoom } from '#regras/feira/carrinho';
import { isCollapsed, type Target } from '#regras/lixo/alvos/alvos';
import { collectNearby } from '#regras/lixo/alvos/grade-de-alvos';
import { useByTool } from '#regras/lixo/alvos/usar';
import { getFreeSpace } from '#regras/lixo/mochila/mochila';
import { pushLoose } from '#regras/lodo/empurrar-soltos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

const nearby: number[] = [];

/** Solto ou mancha, ao alcance da cabeça. */
function isUnder(target: Target | undefined, x: number, z: number, radius: number): boolean {
  if (!target || target.piecesLeft === 0) return false;
  const fallen = isCollapsed(target);
  if (target.kind !== 'loose' && target.kind !== 'dirt' && !fallen) return false;
  const reach = radius + (fallen ? PILE.looseRadiusMeters : 0);
  return Math.hypot(target.x - x, target.z - z) <= reach;
}

function pushAhead(state: GameState, target: Target, radius: number): void {
  const { x, z } = state.floorTool;
  const ahead = radius + PICK_UP.pushAheadMeters;
  const { yaw } = state.player;
  pushLoose(state, target, x - Math.sin(yaw) * ahead, z - Math.cos(yaw) * ahead);
}

export function collectWithTool(
  state: GameState,
  widthMeters: number,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const head = state.floorTool;
  const { capacity } = getStatsOf(state);
  const radius = widthMeters / 2 + PICK_UP.toolMarginMeters;
  let pushed = 0;
  collectNearby(state.targets, head.x, head.z, nearby);
  for (const index of nearby) {
    const target = state.targets[index];
    if (!target || !isUnder(target, head.x, head.z, radius)) continue;
    if (target.kind === 'dirt' || getFreeSpace(state, capacity) + cartRoom(state) > 0) {
      useByTool(state, target, dtSeconds, events);
    } else if (target.kind === 'loose' && pushed < PICK_UP.pushMaxPieces) {
      // Um aviso só, no começo do empurrão.
      if (!head.pushing && pushed === 0) events.push({ type: 'backpackFull' });
      pushed += 1;
      pushAhead(state, target, radius);
    }
  }
  head.pushing = pushed > 0;
}
