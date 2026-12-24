import { REACH, SWEEP } from '../config/loose';
import { blocksAt } from './big-objects';
import { GROUND } from './ground';
import { canStandAt } from './player';
import type { GameState } from './state';
import { collectNearby, relocate } from './target-grid';
import type { Target } from './targets';

const RADIANS = Math.PI / 180;
const COS_HALF_FAN = Math.cos(SWEEP.fanHalfDegrees * RADIANS);
// Altura que um solto pode subir ou descer de uma vez: a mesma de um degrau da pessoa.
const STEP_METERS = 0.25;
const nearby: number[] = [];

/** O solto pode ficar neste ponto? Chão existente, sem obstáculo e sem mudar de nível. */
function canRest(
  target: Target,
  x: number,
  z: number,
  blocks: (x: number, z: number) => boolean,
): boolean {
  if (!canStandAt(x, z) || blocks(x, z)) return false;
  const ground = GROUND.heightAt(x, z);
  return ground !== null && Math.abs(ground - target.y) <= STEP_METERS;
}

/** Empurra para fora quem ficaria perto demais da pessoa, em vez de passar por ela. */
function keepAway(state: GameState, target: Target): void {
  const dx = target.x - state.player.x;
  const dz = target.z - state.player.z;
  const distance = Math.hypot(dx, dz);
  if (distance >= SWEEP.minDistanceMeters || distance < 1e-6) return;
  const push = SWEEP.minDistanceMeters / distance;
  target.x = state.player.x + dx * push;
  target.z = state.player.z + dz * push;
}

/** Anda com o solto pelo que a pessoa andou; se bater, tenta só um dos eixos. */
function follow(state: GameState, target: Target, dx: number, dz: number): void {
  const x = target.x + dx * SWEEP.followShare;
  const z = target.z + dz * SWEEP.followShare;
  const fromX = target.x;
  const fromZ = target.z;
  const blocks = blocksAt(state);
  if (canRest(target, x, z, blocks)) {
    target.x = x;
    target.z = z;
  } else if (canRest(target, x, target.z, blocks)) target.x = x;
  else if (canRest(target, target.x, z, blocks)) target.z = z;
  else return;
  keepAway(state, target);
  relocate(state.targets, target, fromX, fromZ);
}

function isInFan(state: GameState, target: Target): boolean {
  const { player } = state;
  const dx = target.x - player.x;
  const dz = target.z - player.z;
  const distance = Math.hypot(dx, dz);
  const fan = state.levels.reach >= REACH.blowerLevel ? SWEEP.blowerFanMeters : SWEEP.fanMeters;
  if (distance > fan) return false;
  if (distance < 1e-6) return true;
  // Para onde a pessoa olha (yaw 0 olha para -Z).
  const along = (-Math.sin(player.yaw) * dx - Math.cos(player.yaw) * dz) / distance;
  return along >= COS_HALF_FAN;
}

/**
 * Enquanto o botão de varrer está segurado, os soltos do leque à frente andam junto com a pessoa.
 * Soltou o botão, eles ficam onde estão. Só mexe em quem está no leque.
 */
export function updateSweep(state: GameState, held: boolean): void {
  if (!held) return;
  const { player, previousPlayer } = state;
  const dx = player.x - previousPlayer.x;
  const dz = player.z - previousPlayer.z;
  if (dx === 0 && dz === 0) return;
  collectNearby(state.targets, player.x, player.z, nearby);
  for (const index of nearby) {
    const target = state.targets[index];
    if (target?.kind === 'loose' && target.piecesLeft > 0 && isInFan(state, target)) {
      follow(state, target, dx, dz);
    }
  }
}
