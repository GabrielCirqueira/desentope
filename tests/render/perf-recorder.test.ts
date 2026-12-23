import { describe, expect, it } from 'vitest';
import { summarizeFrames } from '../../src/render/perf-recorder';

describe('medição de quadros', () => {
  it('a média esconde a travadinha, os 1% piores não', () => {
    const frames = [...Array<number>(99).fill(0.01), 0.1];
    const report = summarizeFrames(frames);
    expect(report.averageFps).toBeCloseTo(91.7, 1);
    expect(report.lowFps).toBeCloseTo(10);
  });

  it('sem quadros, tudo é zero', () => {
    expect(summarizeFrames([])).toMatchObject({ frames: 0, averageFps: 0, lowFps: 0 });
  });
});
