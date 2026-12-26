// O concreto da praça espera (D8): montes e objetos grandes dele só saem com 4 áreas limpas.
import { AREA_LOCK } from '#configuracao/lixo/areas-da-praca';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';

const isHeavy = (target: Target): boolean => target.kind === 'pile' || target.kind === 'big';

/** Partida antiga em que a pessoa já tinha mexido ali: continua livre. */
export function wasTouched(targets: readonly Target[]): boolean {
  return targets.some(
    (target) =>
      target.area === AREA_LOCK.area &&
      isHeavy(target) &&
      (target.piecesLeft < target.pieces || target.damage > 0),
  );
}

/** Quantas áreas ainda faltam limpar para mexer neste alvo; 0 se está livre. */
export function areasToUnlock(state: GameState, target: Target): number {
  if (state.region !== 'plaza' || state.lockLifted) return 0;
  if (target.area !== AREA_LOCK.area || !isHeavy(target)) return 0;
  let done = 0;
  for (const area of state.areas) if (area.done) done += 1;
  return Math.max(0, AREA_LOCK.areasNeeded - done);
}
