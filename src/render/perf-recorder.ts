import type { WebGLRenderer } from 'three';

export interface PerfReport {
  seconds: number;
  frames: number;
  averageFps: number;
  /** Média dos 1% piores quadros: é onde a travadinha aparece. */
  lowFps: number;
  maxDrawCalls: number;
  maxTriangles: number;
  geometries: number;
  textures: number;
}

export function summarizeFrames(frameSeconds: readonly number[]) {
  const sorted = [...frameSeconds].sort((a, b) => b - a);
  const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
  const worst = sorted.slice(0, Math.max(1, Math.ceil(sorted.length / 100)));
  const seconds = sum(sorted);
  return {
    seconds,
    frames: sorted.length,
    averageFps: seconds > 0 ? sorted.length / seconds : 0,
    lowFps: seconds > 0 ? worst.length / sum(worst) : 0,
  };
}

/** Grava os quadros para a medição. Só em desenvolvimento: `__perf.report()` no console. */
export function createPerfRecorder(renderer: WebGLRenderer) {
  let frames: number[] = [];
  let maxDrawCalls = 0;
  let maxTriangles = 0;
  return {
    add(frameSeconds: number): void {
      // Jogo pausado entrega quadro de duração zero: não conta.
      if (frameSeconds <= 0) return;
      frames.push(frameSeconds);
      maxDrawCalls = Math.max(maxDrawCalls, renderer.info.render.calls);
      maxTriangles = Math.max(maxTriangles, renderer.info.render.triangles);
    },
    reset(): void {
      frames = [];
      maxDrawCalls = 0;
      maxTriangles = 0;
    },
    report(): PerfReport {
      const { geometries, textures } = renderer.info.memory;
      return {
        ...summarizeFrames(frames),
        maxDrawCalls,
        maxTriangles,
        geometries,
        textures,
      };
    },
  };
}
