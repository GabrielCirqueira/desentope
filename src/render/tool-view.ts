import { DirectionalLight, PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { CAMERA } from '../config/camera';
import { TOOL_FEEL, TOOL_VIEW, type ToolFeel, type ToolViewId } from '../config/tool-feel';
import { addLights } from './lights';
import type { ModelStore } from './model-loader';
import { broomCurve } from './tools/broom';
import { handCurve } from './tools/hand';
import { hookCurve } from './tools/hook';
import { hoseCurve } from './tools/hose';
import { shovelCurve } from './tools/shovel';
import { suctionCurve } from './tools/suction';
import { type Curve, createTool, type ToolBehavior } from './tools/tool-behavior';

const CURVES: Record<ToolViewId, Curve> = {
  broom: broomCurve,
  hand: handCurve,
  shovel: shovelCurve,
  hook: hookCurve,
  hose: hoseCurve,
  suction: suctionCurve,
};

export interface ToolView {
  setTool(tool: ToolViewId): void;
  /** No menu a ferramenta não aparece. */
  setVisible(visible: boolean): void;
  setAspect(aspect: number): void;
  /** A ferramenta se mexe a cada puxada. */
  kick(pullsPerSecond: number): void;
  update(dtSeconds: number): void;
  setPulling(held: boolean): void;
  /** O efeito contínuo ligado agora, se houver. */
  getContinuous(): NonNullable<ToolFeel['continuous']> | null;
  /** Desenha por cima do mundo, para a ferramenta nunca entrar numa parede. */
  render(renderer: WebGLRenderer): void;
}

/** A luz extra só existe durante a troca, para a ferramenta nova brilhar. */
function addGlow(scene: Scene): DirectionalLight {
  addLights(scene);
  const glow = new DirectionalLight(0xffe6a0, 0);
  glow.position.set(0, 1, 2);
  scene.add(glow);
  return glow;
}

export function createToolView(models: ModelStore): ToolView {
  const scene = new Scene();
  const glow = addGlow(scene);
  const camera = new PerspectiveCamera(TOOL_VIEW.fovDegrees, 1, CAMERA.nearMeters, 10);
  const tools = new Map<ToolViewId, ToolBehavior>();
  let shown: ToolViewId | null = null;
  let swapTotal: number = TOOL_VIEW.swapSeconds;
  let previous: ToolBehavior | null = null;
  let current: ToolBehavior | null = null;
  let swapLeft = 0;
  let held = false;

  const build = (id: ToolViewId): ToolBehavior => {
    const feel = TOOL_FEEL[id];
    let tool = tools.get(id);
    if (!tool) {
      const model = models.getModel(feel.model);
      const part = feel.part ? model.getObjectByName(feel.part) : undefined;
      tool = createTool(part ?? model, feel, CURVES[id]);
    }
    tools.set(id, tool);
    scene.add(tool.object);
    return tool;
  };

  const animateSwap = (dtSeconds: number): void => {
    swapLeft = Math.max(0, swapLeft - dtSeconds);
    const progress = 1 - swapLeft / swapTotal;
    // Primeira metade: a antiga desce. Segunda: a nova sobe.
    const leaving = progress < 0.5;
    if (previous) previous.object.visible = leaving;
    if (current) current.object.visible = !leaving;
    const lower = Math.abs(leaving ? progress : 1 - progress) * 2 * TOOL_VIEW.swapDropMeters;
    (leaving ? previous : current)?.update(dtSeconds, lower);
    glow.intensity = leaving ? 0 : Math.sin(Math.PI * progress) * TOOL_VIEW.swapGlow;
    if (swapLeft > 0 || !previous) return;
    scene.remove(previous.object);
    previous = null;
  };

  return {
    setVisible(visible) {
      scene.visible = visible;
    },
    setTool(id) {
      if (id === shown) return;
      // Se uma troca ainda estava no meio, a ferramenta de antes sai já.
      if (previous) scene.remove(previous.object);
      previous = current;
      shown = id;
      current = build(id);
      // Com a vassoura no meio, a troca é curta: a pessoa olha a sujeira e já quer esfregar.
      swapTotal =
        id === 'broom' || previous === tools.get('broom')
          ? TOOL_VIEW.quickSwapSeconds
          : TOOL_VIEW.swapSeconds;
      swapLeft = previous ? swapTotal : 0;
      current.object.visible = !previous;
    },
    setAspect(aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    kick(pullsPerSecond) {
      current?.pull(pullsPerSecond);
      previous?.pull(pullsPerSecond);
    },
    update(dtSeconds) {
      if (swapLeft > 0) animateSwap(dtSeconds);
      else current?.update(dtSeconds, 0, held);
    },
    setPulling(value) {
      held = value;
    },
    getContinuous() {
      const ready = held && scene.visible && swapLeft === 0 && shown !== null;
      return ready && shown ? (TOOL_FEEL[shown].continuous ?? null) : null;
    },
    render(renderer) {
      renderer.clearDepth();
      renderer.render(scene, camera);
    },
  };
}
