import { LOOSE } from '../config/pile';

/** Um lugar de peça solta sobre o bloco. */
export interface LooseSlot {
  alive: boolean;
  /** De 0 (acabou de surgir) a 1. */
  grow: number;
  x: number;
  z: number;
  lift: number;
  rx: number;
  ry: number;
  rz: number;
}

export function createSlot(): LooseSlot {
  return { alive: false, grow: 0, x: 0, z: 0, lift: 0, rx: 0, ry: 0, rz: 0 };
}

const around = (amount: number) => (Math.random() * 2 - 1) * amount;

export function spawnSlot(slot: LooseSlot, grow: number): void {
  // Raiz quadrada para espalhar por igual no disco.
  const radius = LOOSE.radiusMeters * Math.sqrt(Math.random());
  const angle = Math.random() * Math.PI * 2;
  slot.alive = true;
  slot.grow = grow;
  slot.x = radius * Math.cos(angle);
  slot.z = radius * Math.sin(angle);
  slot.lift = Math.random() * LOOSE.liftMeters;
  slot.rx = around(LOOSE.tiltRadians);
  slot.ry = around(Math.PI);
  slot.rz = around(LOOSE.tiltRadians);
}

/** A peça solta mais perto do ponto mirado, ou -1. */
export function nearestSlot(slots: readonly LooseSlot[], x: number, z: number): number {
  let best = -1;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const [index, slot] of slots.entries()) {
    const distance = (slot.x - x) ** 2 + (slot.z - z) ** 2;
    if (slot.alive && distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  }
  return best;
}
