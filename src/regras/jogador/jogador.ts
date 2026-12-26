import { PLAYER, PLAYER_START } from '#configuracao/jogador/corpo';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

export interface PlayerPose {
  x: number;
  y: number;
  z: number;
  /** 0 olha para -Z; positivo gira para a esquerda. */
  yaw: number;
  pitch: number;
}

export function createPlayerPose(): PlayerPose {
  return { ...PLAYER_START, pitch: 0 };
}

export function copyPose(from: PlayerPose, to: PlayerPose): void {
  to.x = from.x;
  to.y = from.y;
  to.z = from.z;
  to.yaw = from.yaw;
  to.pitch = from.pitch;
}

export function turnPlayer(pose: PlayerPose, dx: number, dy: number): void {
  pose.yaw -= dx * PLAYER.radiansPerMousePoint;
  const pitch = pose.pitch - dy * PLAYER.radiansPerMousePoint;
  pose.pitch = Math.max(-PLAYER.maxPitchRadians, Math.min(PLAYER.maxPitchRadians, pitch));
}

/** Dá para ficar neste ponto? Chão que existe e nenhum obstáculo em cima. */
export function canStandAt(data: RegionData, x: number, z: number): boolean {
  return data.ground.heightAt(x, z) !== null && !data.obstacles.hits(x, z);
}

/** A altura do chão, se de `fromY` dá para ir ao ponto andando; senão null. */
export function stepHeight(
  data: RegionData,
  x: number,
  z: number,
  fromY: number,
  blocked?: (x: number, z: number) => boolean,
): number | null {
  const height = data.ground.heightAt(x, z);
  if (height === null || data.obstacles.hits(x, z) || blocked?.(x, z)) return null;
  const rise = height - fromY;
  // Desnível alto só se vence por escada ou rampa; descer pulando da calçada vale.
  if (rise > PLAYER.reachStepUpMeters || -rise > PLAYER.reachDropMeters) return null;
  return height;
}

function tryMove(
  data: RegionData,
  pose: PlayerPose,
  x: number,
  z: number,
  blocked?: (x: number, z: number) => boolean,
): boolean {
  const height = stepHeight(data, x, z, pose.y, blocked);
  if (height === null) return false;
  pose.x = x;
  pose.z = z;
  pose.y = height;
  return true;
}

/** `right` e `forward` vão de -1 a 1. Na parede, desliza por um eixo de cada vez. */
export function walkPlayer(
  data: RegionData,
  pose: PlayerPose,
  right: number,
  forward: number,
  meters: number,
  blocked?: (x: number, z: number) => boolean,
): void {
  // Na diagonal não se anda mais rápido.
  const length = Math.max(1, Math.hypot(right, forward));
  const sin = Math.sin(pose.yaw);
  const cos = Math.cos(pose.yaw);
  const dx = ((right * cos - forward * sin) / length) * meters;
  const dz = ((-right * sin - forward * cos) / length) * meters;
  if (tryMove(data, pose, pose.x + dx, pose.z + dz, blocked)) return;
  if (tryMove(data, pose, pose.x + dx, pose.z, blocked)) return;
  tryMove(data, pose, pose.x, pose.z + dz, blocked);
}
