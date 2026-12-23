import { PLAYER, PLAYER_START } from '../config/player';
import { DRY_PLAZA } from '../config/world';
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

/** O chão de agora: a altura da plataforma e se a praça já secou. */
export interface Ground {
  platform: number;
  dry: boolean;
}

function tryMove(pose: PlayerPose, x: number, z: number, ground: Ground): boolean {
  const height = groundHeightAt(x, z, ground.platform, ground.dry);
  if (height === null) return false;
  // Na praça seca há degraus: beirada alta não se sobe nem se pula.
  if (ground.dry && Math.abs(height - pose.y) > DRY_PLAZA.maxStepMeters) return false;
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
  ground: Ground,
): void {
  // Na diagonal não se anda mais rápido.
  const length = Math.max(1, Math.hypot(right, forward));
  const sin = Math.sin(pose.yaw);
  const cos = Math.cos(pose.yaw);
  const dx = ((right * cos - forward * sin) / length) * meters;
  const dz = ((-right * sin - forward * cos) / length) * meters;
  if (tryMove(pose, pose.x + dx, pose.z + dz, ground)) return;
  if (tryMove(pose, pose.x + dx, pose.z, ground)) return;
  tryMove(pose, pose.x, pose.z + dz, ground);
}

/** Acompanha o chão quando a plataforma desce. */
export function settlePlayer(pose: PlayerPose, ground: Ground): void {
  pose.y = groundHeightAt(pose.x, pose.z, ground.platform, ground.dry) ?? pose.y;
}
