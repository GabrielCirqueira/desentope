// O caminho de cada brinquedo: a mesma conta serve para a câmera, para o Léo e para as crianças.
import { TOY_MOTION } from '#configuracao/parque/movimento-dos-brinquedos';
import { regionData } from '#regras/regioes/dados-da-regiao';

const { swing, seesaw, slide } = TOY_MOTION;

export interface ToyPoint {
  x: number;
  y: number;
  z: number;
}

/** Onde o brinquedo está no parque e para onde está virado. */
export function toyRule(id: string): { x: number; z: number; rotationY: number } | null {
  return regionData('park').repairs.find((rule) => rule.slotId === id) ?? null;
}

/** Das medidas do modelo para o mundo. */
export function toyWorld(id: string, local: ToyPoint): ToyPoint {
  const rule = toyRule(id);
  if (!rule) return local;
  const cos = Math.cos(rule.rotationY);
  const sin = Math.sin(rule.rotationY);
  return {
    x: rule.x + local.x * cos + local.z * sin,
    y: local.y,
    z: rule.z - local.x * sin + local.z * cos,
  };
}

/** Para onde se olha no começo, na conta da pessoa (frente = -sen, -cos). */
export function toyYaw(id: string): number {
  const turn = toyRule(id)?.rotationY ?? 0;
  // Na gangorra se olha para a outra ponta (-x); nos outros, para a frente do modelo (+z).
  return id === seesaw.id ? turn + Math.PI / 2 : turn + Math.PI;
}

export const swingAngle = (seconds: number): number =>
  Math.sin((seconds / swing.periodSeconds) * Math.PI * 2) * swing.radians;

export const seesawLift = (seconds: number): number =>
  Math.sin((seconds / seesaw.periodSeconds) * Math.PI * 2) * seesaw.swingMeters;

const mix = (a: readonly number[], b: readonly number[], share: number): [number, number] => [
  (a[0] ?? 0) + ((b[0] ?? 0) - (a[0] ?? 0)) * share,
  (a[1] ?? 0) + ((b[1] ?? 0) - (a[1] ?? 0)) * share,
];

/** Os olhos no escorregador: sobe a escada em 1 s e desce a rampa em 1,2 s. [z, y]. */
export function slidePath(seconds: number): [z: number, y: number] {
  if (seconds < slide.climbSeconds) {
    const share = seconds / slide.climbSeconds;
    if (share < 0.6) return mix(slide.ladder, slide.ladderTop, share / 0.6);
    return mix(slide.ladderTop, slide.top, (share - 0.6) / 0.4);
  }
  const share = Math.min(1, (seconds - slide.climbSeconds) / slide.downSeconds);
  return mix(slide.top, slide.end, share * share);
}

/** Onde ficam os olhos, no mundo. `scale` é o balanço de câmera das opções: 0 deixa parado. */
export function toyEye(id: string, seconds: number, scale: number): ToyPoint | null {
  const amount = Math.min(1, scale);
  if (id === swing.id) {
    const angle = swingAngle(seconds) * amount;
    const y = swing.pivotMeters - swing.ropeMeters * Math.cos(angle) + swing.eyeMeters;
    return toyWorld(id, { x: swing.seatX, y, z: swing.ropeMeters * Math.sin(angle) });
  }
  if (id === seesaw.id) {
    const y = seesaw.eyeMeters + seesawLift(seconds) * amount;
    return toyWorld(id, { x: seesaw.seatX, y, z: 0 });
  }
  if (id !== slide.id || amount === 0) return null;
  const [z, y] = slidePath(seconds);
  return toyWorld(id, { x: 0, y, z });
}

/** Quanto a vista inclina. */
export function toyPitch(id: string, seconds: number, scale: number): number {
  const amount = Math.min(1, scale);
  if (id === swing.id) return swingAngle(seconds) * amount * TOY_MOTION.pitchShare;
  if (id === seesaw.id) return TOY_MOTION.seesawPitchRadians;
  if (id !== slide.id) return 0;
  const { climb, down } = TOY_MOTION.slidePitchRadians;
  return (seconds > slide.climbSeconds ? down : climb) * amount;
}
