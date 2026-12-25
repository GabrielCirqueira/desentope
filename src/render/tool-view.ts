import {
  DirectionalLight,
  type Object3D,
  PerspectiveCamera,
  Scene,
  type WebGLRenderer,
} from 'three';
import { CAMERA } from '../config/camera';
import { TOOL_FEEL, TOOL_VIEW, type ToolFeel, type ToolViewId } from '../config/tool-feel';
import { addLights } from './lights';
import type { ModelStore } from './model-loader';
import { loadShovel } from './shovel-view';
import { blowerCurve } from './tools/blower';
import { broomCurve } from './tools/broom';
import { grabberCurve } from './tools/grabber';
import { handCurve } from './tools/hand';
import { hookCurve } from './tools/hook';
import { splitHook } from './tools/hook-parts';
import { hoseCurve } from './tools/hose';
import { pryCurve } from './tools/pry';
import { rakeCurve } from './tools/rake';
import { shovelCurve } from './tools/shovel';
import { suctionCurve } from './tools/suction';
import { swingCurve } from './tools/swing';
import { type Curve, createTool, type HandOffset, type ToolBehavior } from './tools/tool-behavior';

const CURVES: Record<ToolViewId, Curve> = {
  broom: broomCurve,
  grabber: grabberCurve,
  rake: rakeCurve,
  blower: blowerCurve,
  hand: handCurve,
  shovel: shovelCurve,
  hook: hookCurve,
  hose: hoseCurve,
  suction: suctionCurve,
  axe: swingCurve,
  sledgehammer: swingCurve,
  crowbar: pryCurve,
};

export interface ToolView {
  /** `quick`: troca por mudar de alvo (0,2 s); sem ele, ferramenta nova ganha (0,8 s). */
  setTool(tool: ToolViewId, quick?: boolean): void;
  /** No menu a ferramenta não aparece. */
  setVisible(visible: boolean): void;
  setAspect(aspect: number): void;
  /** A mão acompanha o corpo: atrasa no olhar, balança no passo, recolhe na corrida. */
  setSway(x: number, y: number, z: number): void;
  /** A ferramenta se mexe a cada puxada. */
  kick(pullsPerSecond: number): void;
  update(dtSeconds: number): void;
  setPulling(held: boolean): void;
  /** Uma parte da ferramenta da mão, pelo nome (a garra do gancho, o torrão da pá). */
  part(name: string): Object3D | null;
  /** O que o gesto soma ao lugar da ferramenta; nulo sem ferramenta. */
  handOffset(): HandOffset | null;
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

/** O gancho se divide em cabo e garra, e a pá ganha o torrão; as outras são o modelo. */
function shapeOf(id: ToolViewId, model: Object3D, models: ModelStore): Object3D {
  if (id === 'hook') return splitHook(model);
  return id === 'shovel' ? loadShovel(model, models) : model;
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
      tool = createTool(shapeOf(id, part ?? model, models), feel, CURVES[id]);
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
    setTool(id, quick = false) {
      if (id === shown) return;
      // Se uma troca ainda estava no meio, a ferramenta de antes sai já.
      if (previous) scene.remove(previous.object);
      previous = current;
      shown = id;
      current = build(id);
      // Mudar de alvo troca depressa; ganhar ferramenta nova mostra o brilho de sempre.
      swapTotal = quick ? TOOL_VIEW.quickSwapSeconds : TOOL_VIEW.swapSeconds;
      swapLeft = previous ? swapTotal : 0;
      current.object.visible = !previous;
    },
    setSway(x, y, z) {
      camera.position.set(-x, -y, -z);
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
    part: (name) => current?.object.getObjectByName(name) ?? null,
    handOffset: () => current?.offset ?? null,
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
