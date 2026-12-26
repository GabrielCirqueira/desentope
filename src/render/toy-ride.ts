// O passeio de câmera nos brinquedos e assentos: balança, desce, sobe e volta, ou fica sentado.
import type { PerspectiveCamera } from 'three';
import { SEATING, TOY_IDS, TOY_RIDE_CYCLES, TOY_RIDES } from '#configuracao/parque/brinquedos';

interface Spot {
  x: number;
  z: number;
}

function curveOf(kind: 'swing' | 'descent' | 'hop', share: number): number {
  if (kind === 'swing') return Math.sin(share * Math.PI * 2 * TOY_RIDE_CYCLES) * (1 - share);
  if (kind === 'descent') return (1 - share) ** 2;
  return Math.sin(share * Math.PI);
}

export function createToyRide() {
  let id: string | null = null;
  let elapsed = 0;
  let seat: Spot | null = null;
  let from: Spot = { x: 0, z: 0 };

  /** Sentado: a câmera vai para o assento e só sai quando a pessoa anda. */
  function sit(camera: PerspectiveCamera, scale: number, player: Spot): void {
    const ride = id ? TOY_RIDES[id] : undefined;
    if (!ride || !seat) return;
    if (Math.hypot(player.x - from.x, player.z - from.z) > SEATING.standMeters) {
      id = null;
      return;
    }
    const weight = Math.min(1, elapsed / SEATING.settleSeconds);
    const [dx, dz] = SEATING.offsets[id ?? ''] ?? [0, 0];
    camera.position.x += (seat.x + dx - camera.position.x) * weight;
    camera.position.z += (seat.z + dz - camera.position.z) * weight;
    camera.position.y += weight * ride.heightMeters;
    if (ride.kind !== 'swing') return;
    // O balanço respeita a opção de movimento: 0% fica parado.
    const wave = Math.sin((elapsed / ride.seconds) * Math.PI * 2) * Math.min(1, scale) * weight;
    // Vai e volta no eixo do balanço (z), para onde quer que a pessoa olhe.
    camera.position.z += wave * SEATING.swingMeters;
    camera.position.y += Math.abs(wave) * SEATING.swingMeters * 0.35;
    camera.rotation.x += wave * ride.pitchRadians;
  }

  return {
    start(toy: string, at: Spot | null, player: Spot): void {
      // Os do parque são movidos pelo estado da partida (`park-ride.ts`).
      if (!TOY_RIDES[toy] || (TOY_IDS as readonly string[]).includes(toy)) return;
      id = toy;
      elapsed = 0;
      seat = at;
      from = { x: player.x, z: player.z };
    },
    /** `scale` é o balanço de câmera das opções: 0 desliga. */
    apply(camera: PerspectiveCamera, frameSeconds: number, scale: number, player: Spot): void {
      const ride = id ? TOY_RIDES[id] : undefined;
      if (!ride) return;
      elapsed += frameSeconds;
      if (ride.hold) {
        sit(camera, scale, player);
        return;
      }
      const share = elapsed / ride.seconds;
      if (share >= 1 || scale <= 0) {
        id = null;
        return;
      }
      const curve = curveOf(ride.kind, share) * Math.min(1, scale);
      camera.position.y += curve * ride.heightMeters;
      camera.rotation.x += curve * ride.pitchRadians;
    },
  };
}
