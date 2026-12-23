import { PLAYER, PLAYER_START } from '../config/player';
import { groundHeightAt } from './walkable';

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

function tryMove(pose: PlayerPose, x: number, z: number, platform: number): boolean {
  const height = groundHeightAt(x, z, platform);
  if (height === null) return false;
  pose.x = x;
  pose.z = z;
  pose.y = height;
  return true;
}

/** `right` e `forward` vão de -1 a 1. Na borda, desliza por um eixo de cada vez. */
export function walkPlayer(
  pose: PlayerPose,
  right: number,
  forward: number,
  meters: number,
  platform: number,
): void {
  // Na diagonal não se anda mais rápido.
  const length = Math.max(1, Math.hypot(right, forward));
  const sin = Math.sin(pose.yaw);
  const cos = Math.cos(pose.yaw);
  const dx = ((right * cos - forward * sin) / length) * meters;
  const dz = ((-right * sin - forward * cos) / length) * meters;
  if (tryMove(pose, pose.x + dx, pose.z + dz, platform)) return;
  if (tryMove(pose, pose.x + dx, pose.z, platform)) return;
  tryMove(pose, pose.x, pose.z + dz, platform);
}

/** Acompanha o chão quando a plataforma desce. */
export function settlePlayer(pose: PlayerPose, platform: number): void {
  pose.y = groundHeightAt(pose.x, pose.z, platform) ?? pose.y;
}
