import { Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { TOOL_VIEW } from '../../src/config/tool-feel';
import { TOOLS } from '../../src/config/tools';
import type { ModelStore } from '../../src/render/model-loader';
import { createToolView } from '../../src/render/tool-view';
import { handCurve } from '../../src/render/tools/hand';
import { hookCurve } from '../../src/render/tools/hook';
import { shovelCurve } from '../../src/render/tools/shovel';
import { createTool, type Motion } from '../../src/render/tools/tool-behavior';

const at = (curve: typeof handCurve, progress: number): Motion => {
  const out = { reach: 0, dip: 0, tilt: 0 };
  curve(progress, out);
  return out;
};

describe('movimento das ferramentas', () => {
  it.each([handCurve, shovelCurve, hookCurve])('começa e termina parada', (curve) => {
    for (const progress of [0, 1]) {
      for (const value of Object.values(at(curve, progress))) expect(value).toBeCloseTo(0);
    }
  });

  it('o gancho vai à frente e depois puxa para trás', () => {
    expect(at(hookCurve, 0.25).reach).toBeCloseTo(1);
    expect(at(hookCurve, 0.7).reach).toBeCloseTo(-0.8);
  });

  it('puxar rápido encurta o movimento em vez de atropelar', () => {
    const feel = {
      model: 'hand',
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: 1,
      pull: { seconds: 0.4, reachMeters: 1, dipMeters: 0, tiltRadians: 0 },
    } as const;
    const tool = createTool(new Object3D(), feel, handCurve);
    tool.pull(10);
    tool.update(0.085, 0);
    expect(tool.object.position.z).toBeCloseTo(0);
  });
});

describe('troca de ferramenta', () => {
  const models = { getModel: () => new Object3D() } as unknown as ModelStore;

  it('troca durante a puxada, com a loja aberta, sem erro', () => {
    const view = createToolView(models);
    view.setTool(TOOLS[0].id);
    view.kick(2);
    view.setVisible(false);
    for (const { id } of TOOLS) {
      view.setTool(id);
      view.kick(2);
      view.update(TOOL_VIEW.swapSeconds / 3);
    }
    for (let i = 0; i < 10; i++) view.update(TOOL_VIEW.swapSeconds);
    expect(() => view.setTool('hand')).not.toThrow();
  });
});
