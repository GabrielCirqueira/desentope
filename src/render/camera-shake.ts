import type { PerspectiveCamera } from 'three';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';

/** Tremor leve ao arrancar peças. Aplicar depois de posicionar a câmera. */
export function createCameraShake() {
  let left = 0;
  let time = 0;
  let scale = 1;
  let force = 1;
  return {
    /** 1 é o tremor padrão; 0 desliga. */
    setScale(value: number): void {
      scale = value;
    },
    /** `strength`: 1 é a puxada comum. Um tranco fraco não corta um forte no meio. */
    kick(strength = 1): void {
      force = left > 0 ? Math.max(force, strength) : strength;
      left = FEEL.shake.seconds;
    },
    apply(camera: PerspectiveCamera, dtSeconds: number): void {
      if (left <= 0) return;
      left = Math.max(0, left - dtSeconds);
      time += dtSeconds;
      const strength = FEEL.shake.radians * scale * force * (left / FEEL.shake.seconds);
      const phase = time * FEEL.shake.wavesPerSecond * Math.PI * 2;
      camera.rotation.x += Math.sin(phase) * strength;
      camera.rotation.z += Math.cos(phase * 0.7) * strength;
    },
  };
}
