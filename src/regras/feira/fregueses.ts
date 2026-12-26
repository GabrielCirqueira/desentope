// Onde está quem faz compras, atende ou corre na feira. Só depende do relógio e das barracas.
import { SHOPPING } from '#configuracao/feira/fregueses';
import type { ResidentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

interface Stop {
  x: number;
  z: number;
  /** Para onde olha quando para: a barraca. */
  facing: number;
}

/** O ponto na frente de cada barraca montada, na ordem da volta. */
function stops(state: GameState): Stop[] {
  const list: Stop[] = [];
  for (const index of SHOPPING.order) {
    const stall = dataOf(state).repairs[index];
    if (!stall || state.revival.repaired[index] !== true) continue;
    const dx = Math.sin(stall.rotationY) * SHOPPING.standMeters;
    const dz = Math.cos(stall.rotationY) * SHOPPING.standMeters;
    list.push({ x: stall.x + dx, z: stall.z + dz, facing: Math.atan2(-dx, -dz) });
  }
  return list;
}

function between(from: Stop, to: Stop, share: number): ResidentPose {
  return {
    x: from.x + (to.x - from.x) * share,
    z: from.z + (to.z - from.z) * share,
    moving: true,
    facing: Math.atan2(to.x - from.x, to.z - from.z),
  };
}

const walkSeconds = (from: Stop, to: Stop): number =>
  Math.hypot(to.x - from.x, to.z - from.z) / SHOPPING.walkMetersPerSecond;

/** Para 8 s de frente para a barraca e segue para a próxima. */
export function shoppingPose(
  state: GameState,
  who: { startStall: number; delaySeconds: number },
  seconds = state.playSeconds,
): ResidentPose | null {
  const list = stops(state);
  if (list.length < SHOPPING.minStalls) return null;
  const legs = list.map((_, i) => {
    const from = list[(i + who.startStall) % list.length] as Stop;
    const to = list[(i + who.startStall + 1) % list.length] as Stop;
    return { from, to, walk: walkSeconds(from, to) };
  });
  const lap = legs.reduce((sum, leg) => sum + SHOPPING.pauseSeconds + leg.walk, 0);
  let left = (seconds + who.delaySeconds) % lap;
  for (const { from, to, walk } of legs) {
    if (left < SHOPPING.pauseSeconds) return { ...from, moving: false };
    left -= SHOPPING.pauseSeconds;
    if (left < walk) return between(from, to, left / walk);
    left -= walk;
  }
  return null;
}

/** O Seu Jorge ao lado da barraca de peixe, quando ela está montada. */
export function fishSellerPose(state: GameState): ResidentPose | null {
  const { stall: index, sideMeters, frontMeters } = SHOPPING.fish;
  const stall = dataOf(state).repairs[index];
  if (!stall || state.revival.repaired[index] !== true) return null;
  const sin = Math.sin(stall.rotationY);
  const cos = Math.cos(stall.rotationY);
  return {
    x: stall.x + cos * sideMeters + sin * frontMeters,
    z: stall.z - sin * sideMeters + cos * frontMeters,
    moving: false,
    facing: stall.rotationY,
  };
}

/** O Léo vai e volta correndo, sem parar. */
export function runnerPose(seconds: number): ResidentPose {
  const { fromX, toX, z, metersPerSecond } = SHOPPING.runner;
  const length = toX - fromX;
  const run = (seconds * metersPerSecond) % (2 * length);
  const back = run >= length;
  return {
    x: back ? toX - (run - length) : fromX + run,
    z,
    moving: true,
    running: true,
    facing: back ? -Math.PI / 2 : Math.PI / 2,
  };
}
