import type { PerspectiveCamera } from 'three';
import { PLAYER } from '../config/player';

const approach = (value: number, target: number, amount: number): number =>
  value + Math.max(-amount, Math.min(amount, target - value));

/** Os dois efeitos da câmera de quem anda: acompanhar a queda e abrir o campo de visão ao correr. */
export function createPlayerFeel() {
  let run = 0;
  let eyeY: number | null = null;
  // Em 0,2 s o olho cobre quase toda a queda.
  const followSeconds = PLAYER.dropSeconds / 3;

  return {
    /** Depois de posicionar a câmera no quadro. `reduceMotion` desliga o campo de visão. */
    update(
      camera: PerspectiveCamera,
      running: boolean,
      baseFovDegrees: number,
      reduceMotion: boolean,
      frameSeconds: number,
    ): void {
      run = approach(run, running && !reduceMotion ? 1 : 0, frameSeconds / PLAYER.runFovSeconds);
      const fov = baseFovDegrees + PLAYER.runFovDegrees * run;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      const target = camera.position.y;
      // Salto grande (partida carregada, câmera nova): sem deslizar.
      eyeY =
        eyeY === null || Math.abs(target - eyeY) > 2
          ? target
          : eyeY + (target - eyeY) * (1 - Math.exp(-frameSeconds / followSeconds));
      camera.position.y = eyeY;
    },
  };
}
