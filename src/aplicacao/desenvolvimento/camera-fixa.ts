import type { PerspectiveCamera } from 'three';
import { DEBUG_VIEWS } from '#configuracao/jogador/camera';

/** Põe a câmera numa posição fixa de conferência, pedida por `?camera=nome`. */
export function applyDebugView(camera: PerspectiveCamera, name: string | null): boolean {
  const view = Object.entries(DEBUG_VIEWS).find(([key]) => key === name)?.[1];
  if (!view) return false;
  const [x, y, z] = view.position;
  const [targetX, targetY, targetZ] = view.target;
  camera.position.set(x, y, z);
  camera.lookAt(targetX, targetY, targetZ);
  camera.fov = view.fovDegrees;
  camera.updateProjectionMatrix();
  return true;
}
