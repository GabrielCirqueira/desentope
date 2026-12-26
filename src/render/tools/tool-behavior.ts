import { type Object3D, Vector3 } from 'three';
import { TOOL_VIEW, type ToolFeel } from '#configuracao/ferramentas/comum/sensacao-na-mao';

/** Quanto de cada movimento, num momento da puxada. -1 a 1. */
export interface Motion {
  reach: number;
  dip: number;
  tilt: number;
}

/** O desenho da puxada: recebe o progresso de 0 a 1 e escreve em `out`. */
export type Curve = (progress: number, out: Motion) => void;

/** O que o gesto soma ao lugar da ferramenta na mão. */
export interface HandOffset {
  move: Vector3;
  tilt: Vector3;
}

export interface ToolBehavior {
  readonly object: Object3D;
  readonly offset: HandOffset;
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
  const offset: HandOffset = { move: new Vector3(), tilt: new Vector3() };
  let left = 0;
  /** De 0 (posição de sempre) a 1 (posição de segurar). */
  let holding = 0;
  const { hold } = feel;
  const mix = (from: number, to: number | undefined): number =>
    to === undefined ? from : from + (to - from) * holding;

  const place = (lowerMeters: number): void => {
    const x = mix(feel.position[0], hold?.position[0]);
    const y = mix(feel.position[1], hold?.position[1]);
    const z = mix(feel.position[2], hold?.position[2]);
    const rx = mix(feel.rotation[0], hold?.rotation[0]);
    const ry = mix(feel.rotation[1], hold?.rotation[1]);
    const rz = mix(feel.rotation[2], hold?.rotation[2]);
    const { reachMeters, dipMeters, tiltRadians } = feel.pull;
    const { move, tilt } = offset;
    object.position.set(
      x + move.x,
      y + move.y - motion.dip * dipMeters - lowerMeters,
      z + move.z - motion.reach * reachMeters,
    );
    object.rotation.set(rx + tilt.x + motion.tilt * tiltRadians, ry + tilt.y, rz + tilt.z);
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
    offset,
    pull(pullsPerSecond) {
      duration = Math.min(feel.pull.seconds, TOOL_VIEW.maxPullShare / pullsPerSecond);
      left = duration;
    },
    update(dtSeconds, lowerMeters, held = false) {
      left = Math.max(0, left - dtSeconds);
      if (hold) {
        const change = dtSeconds / hold.seconds;
        holding = Math.min(1, Math.max(0, holding + (held ? change : -change)));
      }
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
