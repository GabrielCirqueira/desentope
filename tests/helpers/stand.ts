import { CAMERA } from '../../src/config/camera';
import { FINALE_VIEW } from '../../src/config/finale';
import { FLOOR_TOOL } from '../../src/config/floor-tools';
import { AIM } from '../../src/config/interactions';
import { TARGET_RULES } from '../../src/config/targets';
import { getFreeSpace } from '../../src/sim/backpack';
import { getFloorTool } from '../../src/sim/floor-tool';
import { dataOf, regionData, type Station } from '../../src/sim/region-data';
import type { GameState } from '../../src/sim/state';
import { getStats } from '../../src/sim/stats';
import { step } from '../../src/sim/step';
import type { Target } from '../../src/sim/targets';

const GROUND = regionData('plaza').ground;

const DISTANCE_METERS = 1.2;

/** Põe a pessoa a 1,2 m do alvo, olhando para o centro dele. */
export function standAtTarget(state: GameState, target: Target): void {
  const x = target.x;
  const z = target.z + DISTANCE_METERS;
  const y = GROUND.heightAt(x, z) ?? target.y;
  const eye = y + CAMERA.eyeHeightMeters;
  const center = target.y + AIM.centerHeightMeters[target.kind];
  const pitch = Math.atan2(center - eye, DISTANCE_METERS);
  Object.assign(state.player, { x, y, z, yaw: 0, pitch });
  Object.assign(state.previousPlayer, state.player);
}

/** Os alvos que o robô consegue usar agora: com peças e com lugar na mochila. */
export function usableTargets(state: GameState, skip: ReadonlySet<number>): Target[] {
  const { capacity } = getStats(state.levels);
  const full = getFreeSpace(state, capacity) === 0;
  return state.targets.filter((target) => {
    if (target.piecesLeft === 0 || skip.has(target.index)) return false;
    return !(full && TARGET_RULES[target.kind].usesBackpack);
  });
}

/**
 * O próximo alvo do robô: o de menor área com Força suficiente, preferindo o que enche a mochila.
 * `skip` guarda os que não deram resultado. As outras rotas ficam em `tests/bot/routes.ts`.
 */
export function nextTarget(state: GameState, skip: ReadonlySet<number>): Target | null {
  let best: Target | null = null;
  for (const target of usableTargets(state, skip)) {
    const better =
      !best ||
      target.area < best.area ||
      (target.area === best.area &&
        TARGET_RULES[target.kind].usesBackpack > TARGET_RULES[best.kind].usesBackpack);
    if (better) best = target;
  }
  return best;
}

/** Põe a pessoa ao lado do tampão do bueiro grande, no meio da praça. */
export function standAtPlug(state: GameState): void {
  const { x, z } = FINALE_VIEW.center;
  const y = GROUND.heightAt(x, z + 1) ?? 0;
  Object.assign(state.player, { x, y, z: z + 1, yaw: 0, pitch: 0 });
  Object.assign(state.previousPlayer, state.player);
}

/** Põe a pessoa diante da coleta. */
/** Põe a pessoa diante da barraca. */
/** A estação: a primeira da praça (a de sempre); nas outras regiões, a mais perto. */
function stationFor(state: GameState, kind: Station['kind']): Station {
  const data = dataOf(state);
  const list = data.stations.filter((station) => station.kind === kind);
  const away = (s: Station): number => Math.hypot(s.x - state.player.x, s.z - state.player.z);
  const near = list.reduce((best, s) => (away(s) < away(best) ? s : best), list[0] as Station);
  return data.gate ? near : (list[0] as Station);
}

export function standAtShop(state: GameState): GameState {
  const { x, z } = stationFor(state, 'shop');
  Object.assign(state.player, { x, y: GROUND.heightAt(x, z) ?? 0, z, yaw: 0, pitch: 0 });
  Object.assign(state.previousPlayer, state.player);
  return state;
}

export function standAtDumpster(state: GameState): GameState {
  const { x, z } = stationFor(state, 'dumpster');
  Object.assign(state.player, { x, y: GROUND.heightAt(x, z) ?? 0, z, yaw: 0, pitch: 0 });
  Object.assign(state.previousPlayer, state.player);
  return state;
}

/** Vai à coleta e vende, sem contar o tempo da viagem. */
export function sellAndReturn(state: GameState): void {
  step(standAtDumpster(state), [{ type: 'sell' }], 0);
}

const LOOK_DOWN = -1.2;

/** A cabeça da ferramenta em (x, z), andando no sentido de +x ou -x. */
export function placeAt(state: GameState, x: number, z: number, direction: 1 | -1): void {
  const reach = FLOOR_TOOL.nearMeters + getFloorTool(state).widthMeters * 0.12;
  Object.assign(state.player, {
    x: x - direction * reach,
    z,
    yaw: -direction * (Math.PI / 2),
    pitch: LOOK_DOWN,
  });
  Object.assign(state.previousPlayer, state.player);
}
