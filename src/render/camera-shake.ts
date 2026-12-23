import type { PerspectiveCamera } from 'three';
import { FEEL } from '../config/feel';

/** Tremor leve ao arrancar peças. Aplicar depois de posicionar a câmera. */
export function createCameraShake() {
  let left = 0;
  let time = 0;
  return {
    kick(): void {
      left = FEEL.shake.seconds;
    },
    apply(camera: PerspectiveCamera, dtSeconds: number): void {
      if (left <= 0) return;
      left = Math.max(0, left - dtSeconds);
      time += dtSeconds;
      const strength = FEEL.shake.radians * (left / FEEL.shake.seconds);
      const phase = time * FEEL.shake.wavesPerSecond * Math.PI * 2;
      camera.rotation.x += Math.sin(phase) * strength;
      camera.rotation.z += Math.cos(phase * 0.7) * strength;
    },
  };
}
