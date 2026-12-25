// O passeio de câmera nos brinquedos do parque (tópico 193): balança, desce, sobe e volta.
import type { PerspectiveCamera } from 'three';
import { TOY_RIDE_CYCLES, TOY_RIDES } from '../config/toys';

export function createToyRide() {
  let id: string | null = null;
  let elapsed = 0;
  return {
    start(toy: string): void {
      if (TOY_RIDES[toy]) {
        id = toy;
        elapsed = 0;
      }
    },
    /** `scale` é o balanço de câmera das opções: 0 desliga. */
    apply(camera: PerspectiveCamera, frameSeconds: number, scale: number): void {
      const ride = id ? TOY_RIDES[id] : undefined;
      if (!ride || scale <= 0) return;
      elapsed += frameSeconds;
      const share = elapsed / ride.seconds;
      if (share >= 1) {
        id = null;
        return;
      }
      let curve = 0;
      if (ride.kind === 'swing')
        curve = Math.sin(share * Math.PI * 2 * TOY_RIDE_CYCLES) * (1 - share);
      else if (ride.kind === 'descent') curve = (1 - share) ** 2;
      else curve = Math.sin(share * Math.PI);
      camera.position.y += curve * ride.heightMeters * Math.min(1, scale);
      camera.rotation.x += curve * ride.pitchRadians * Math.min(1, scale);
    },
  };
}
