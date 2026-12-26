import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';

/** O que se vê do monte neste quadro: o tamanho suavizado e o quanto ele se inclina. */
export interface PileShape {
  /** Fração que falta do monte, suavizada: 1 é cheio, 0 é vazio. */
  fraction: number;
  /** Inclinação, em radianos, com sinal, na direção (`dirX`, `dirZ`) da puxada. */
  lean: number;
  dirX: number;
  dirZ: number;
  /** Tremor lateral, em metros (objeto grande). */
  shakeX: number;
  shakeZ: number;
}

interface Motion {
  shown: number;
  goal: number;
  amp: number;
  phase: number;
  dirX: number;
  dirZ: number;
}

const REST = 0.002;

/**
 * O balanço e o murchar dos montes que estão sendo puxados. Só guarda quem se mexe: o monte
 * parado volta a ser desenhado como sempre, sem custo por quadro.
 */
export function createPileFeel() {
  const motions = new Map<number, Motion>();

  return {
    /** Uma puxada no monte. `fraction` é o que falta dele já depois dela. */
    hit(index: number, dirX: number, dirZ: number, fraction: number, piecesLeft: number): void {
      const { lastPieces, lastSwayFactor, swayRadians } = FEEL.pile;
      let motion = motions.get(index);
      if (!motion) {
        // Começa do tamanho de antes da puxada, para a descida ser vista.
        motion = { shown: fraction, goal: fraction, amp: 0, phase: 0, dirX, dirZ };
        motions.set(index, motion);
      }
      motion.goal = fraction;
      motion.amp = swayRadians * (piecesLeft <= lastPieces ? lastSwayFactor : 1);
      motion.phase = 0;
      motion.dirX = dirX;
      motion.dirZ = dirZ;
    },
    active: (index: number): boolean => motions.has(index),
    /** Escreve em `out` o que desenhar. Falso se o monte está parado. */
    shape(index: number, goal: number, out: PileShape): boolean {
      const motion = motions.get(index);
      if (!motion) return false;
      motion.goal = goal;
      out.fraction = motion.shown;
      out.lean = motion.amp * Math.sin(motion.phase);
      out.dirX = motion.dirX;
      out.dirZ = motion.dirZ;
      out.shakeX = 0;
      out.shakeZ = 0;
      return true;
    },
    update(dtSeconds: number): void {
      const { smoothSeconds, swayDecaySeconds, swayWavesPerSecond } = FEEL.pile;
      for (const [index, motion] of motions) {
        motion.shown += (motion.goal - motion.shown) * (1 - Math.exp(-dtSeconds / smoothSeconds));
        motion.amp *= Math.exp(-dtSeconds / swayDecaySeconds);
        motion.phase += dtSeconds * swayWavesPerSecond * Math.PI * 2;
        if (Math.abs(motion.goal - motion.shown) < REST && motion.amp < REST) motions.delete(index);
      }
    },
    clear(): void {
      motions.clear();
    },
  };
}
