import { Group, type Object3D, PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { LEVEL_RINGS } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import {
  TOOL_FEEL,
  TOOL_VIEW,
  type ToolFeel,
  type ToolViewId,
} from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { CAMERA } from '#configuracao/jogador/camera';
import { addLights } from '#desenho/ambiente/luzes';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { addLevelRings } from '#desenho/ferramentas/comum/anel-de-nivel';
import {
  type Curve,
  createTool,
  type HandOffset,
  type ToolBehavior,
} from '#desenho/ferramentas/comum/comportamento';
import { hookCurve } from '#desenho/ferramentas/curvas/gancho';
import { swingCurve } from '#desenho/ferramentas/curvas/golpe';
import { hoseCurve } from '#desenho/ferramentas/curvas/mangueira';
import { handCurve } from '#desenho/ferramentas/curvas/mao';
import { shovelCurve } from '#desenho/ferramentas/curvas/pa';
import { pryCurve } from '#desenho/ferramentas/curvas/pe-de-cabra';
import { grabberCurve } from '#desenho/ferramentas/curvas/pegador';
import { rakeCurve } from '#desenho/ferramentas/curvas/rastelo';
import { blowerCurve } from '#desenho/ferramentas/curvas/soprador';
import { suctionCurve } from '#desenho/ferramentas/curvas/succao';
import { broomCurve } from '#desenho/ferramentas/curvas/vassoura';
import { splitHook } from '#desenho/ferramentas/gancho/partes-do-gancho';
import { loadShovel } from '#desenho/ferramentas/pa/pa';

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
  /** Nulo: a mão fica sem nada (o Escovão tem desenho próprio). */
  setTool(tool: ToolViewId | null): void;
  /** O nível da ferramenta da mão: o anel do cabo mostra o marco. */
  setLevel(level: number): void;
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

/** O gancho se divide em cabo e garra, e a pá ganha o torrão; as outras são o modelo. */
function shapeOf(id: ToolViewId, model: Object3D, models: ModelStore): Object3D {
  if (id === 'hook') return splitHook(model);
  return id === 'shovel' ? loadShovel(model, models) : model;
}

/** Gira o modelo em volta do cabo, por dentro: o gesto continua somando na ferramenta inteira. */
function rolled(model: Object3D, rollRadians: number | undefined): Object3D {
  if (!rollRadians) return model;
  model.rotation.y += rollRadians;
  return new Group().add(model);
}

export function createToolView(models: ModelStore): ToolView {
  const scene = new Scene();
  addLights(scene);
  const camera = new PerspectiveCamera(TOOL_VIEW.fovDegrees, 1, CAMERA.nearMeters, 10);
  const tools = new Map<ToolViewId, ToolBehavior>();
  const rings = new Map<ToolViewId, (level: number) => void>();
  let shown: ToolViewId | null = null;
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
      const shape = rolled(shapeOf(id, part ?? model, models), feel.rollRadians);
      tool = createTool(shape, feel, CURVES[id]);
      const height = LEVEL_RINGS.heightMeters[id];
      if (height) rings.set(id, addLevelRings(tool.object, height));
    }
    tools.set(id, tool);
    scene.add(tool.object);
    return tool;
  };

  const animateSwap = (dtSeconds: number): void => {
    swapLeft = Math.max(0, swapLeft - dtSeconds);
    const progress = 1 - swapLeft / TOOL_VIEW.swapSeconds;
    // Primeira metade: a antiga desce. Segunda: a nova sobe.
    const leaving = progress < 0.5;
    if (previous) previous.object.visible = leaving;
    if (current) current.object.visible = !leaving;
    const lower = Math.abs(leaving ? progress : 1 - progress) * 2 * TOOL_VIEW.swapDropMeters;
    (leaving ? previous : current)?.update(dtSeconds, lower);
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
      current = id ? build(id) : null;
      shown = id;
      swapLeft = TOOL_VIEW.swapSeconds;
      if (current) current.object.visible = false;
    },
    setLevel(level) {
      if (shown) rings.get(shown)?.(level);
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
      if (!current && !previous) return;
      renderer.clearDepth();
      renderer.render(scene, camera);
    },
  };
}
