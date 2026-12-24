import type { Object3D } from 'three';
import { TOOL_VIEW, type ToolFeel } from '../../config/tool-feel';

/** Quanto de cada movimento, num momento da puxada. -1 a 1. */
export interface Motion {
  reach: number;
  dip: number;
  tilt: number;
}

/** O desenho da puxada: recebe o progresso de 0 a 1 e escreve em `out`. */
export type Curve = (progress: number, out: Motion) => void;

export interface ToolBehavior {
  readonly object: Object3D;
  /** Começa o movimento de uma puxada. */
  pull(pullsPerSecond: number): void;
  /** `lowerMeters` abaixa a ferramenta inteira, na troca. */
  update(dtSeconds: number, lowerMeters: number, held?: boolean): void;
}

/** O que toda ferramenta tem: parada no lugar e um movimento ao puxar. */
export function createTool(model: Object3D, feel: ToolFeel, curve: Curve): ToolBehavior {
  const object = model.clone();
  object.scale.setScalar(feel.scale * TOOL_VIEW.sizeFactor);
  const motion: Motion = { reach: 0, dip: 0, tilt: 0 };
  let duration = feel.pull.seconds;
  let left = 0;

  const place = (lowerMeters: number): void => {
    const [x, y, z] = feel.position;
    const [rx, ry, rz] = feel.rotation;
    const { reachMeters, dipMeters, tiltRadians } = feel.pull;
    object.position.set(
      x,
      y - motion.dip * dipMeters - lowerMeters,
      z - motion.reach * reachMeters,
    );
    object.rotation.set(rx + motion.tilt * tiltRadians, ry, rz);
  };
  place(0);
  let time = 0;

  /** Ferramenta ligada treme enquanto o botão está segurado. */
  const vibrate = (): void => {
    const meters = feel.continuous?.vibrationMeters ?? 0;
    object.position.x += Math.sin(time * 90) * meters;
    object.position.y += Math.cos(time * 113) * meters;
  };

  return {
    object,
    pull(pullsPerSecond) {
      duration = Math.min(feel.pull.seconds, TOOL_VIEW.maxPullShare / pullsPerSecond);
      left = duration;
    },
    update(dtSeconds, lowerMeters, held = false) {
      left = Math.max(0, left - dtSeconds);
      motion.reach = 0;
      motion.dip = 0;
      motion.tilt = 0;
      if (left > 0) curve(1 - left / duration, motion);
      place(lowerMeters);
      time += dtSeconds;
      if (held) vibrate();
    },
  };
}
