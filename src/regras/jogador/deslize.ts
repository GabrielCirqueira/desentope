import { PLAYER } from '#configuracao/jogador/corpo';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { cartRoom } from '#regras/feira/carrinho';
import { collectNearby } from '#regras/lixo/alvos/grade-de-alvos';
import { useTargetOnce } from '#regras/lixo/alvos/usar';
import { getFreeSpace } from '#regras/lixo/mochila/mochila';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

const nearby: number[] = [];

/** Deslizar por cima de soltos cata os que couberem na mochila, sem precisar mirar. */
export function collectWhileSliding(state: GameState, events: GameEvent[]): void {
  if (state.motion.slideSeconds <= 0) return;
  const { player, targets } = state;
  const { capacity } = getStatsOf(state);
  collectNearby(targets, player.x, player.z, nearby);
  for (const index of nearby) {
    if (getFreeSpace(state, capacity) + cartRoom(state) === 0) return;
    const target = targets[index];
    if (target?.kind !== 'loose' || target.piecesLeft === 0) continue;
    const reach = Math.hypot(target.x - player.x, target.z - player.z);
    if (reach <= PLAYER.slidePickMeters) useTargetOnce(state, target, events);
  }
}
