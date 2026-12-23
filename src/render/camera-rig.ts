import type { PerspectiveCamera } from 'three';
import { CAMERA } from '../config/camera';
import type { GameState } from '../sim/state';

const mix = (from: number, to: number, alpha: number) => from + (to - from) * alpha;

/** Câmera nos olhos, entre o passo anterior e o atual. Sem balanço. */
export function applyPlayerCamera(
  camera: PerspectiveCamera,
  { player, previousPlayer }: GameState,
  alpha: number,
): void {
  camera.position.set(
    mix(previousPlayer.x, player.x, alpha),
    mix(previousPlayer.y, player.y, alpha) + CAMERA.eyeHeightMeters,
    mix(previousPlayer.z, player.z, alpha),
  );
  camera.rotation.set(
    mix(previousPlayer.pitch, player.pitch, alpha),
    mix(previousPlayer.yaw, player.yaw, alpha),
    0,
    'YXZ',
  );
}
