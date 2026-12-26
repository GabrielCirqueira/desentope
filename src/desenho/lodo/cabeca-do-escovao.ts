// A ferramenta de cada nível: a cabeça (alargada só na largura) e o cabo, tirados do modelo.
import { Box3, type Material, Mesh, type Object3D, type Scene, type ShaderMaterial } from 'three';
import { FLOOR_MODELS, FLOOR_TOOLS, type FloorToolKind } from '#configuracao/lodo/escovoes';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { addBarRings } from '#desenho/ferramentas/comum/anel-de-nivel';

export interface FloorHead {
  head: Object3D;
  /** As máquinas têm guidão fixo, sem cabo até a mão. */
  handle: Object3D | null;
  /** Onde o cabo encaixa, no espaço da cabeça. */
  socket: Object3D['position'];
  modelWidthMeters: number;
  /** Mostra o anel do marco deste nível. */
  setLevel(level: number): void;
}

/** A mesma paleta, sem lodo nem detalhe de cenário: a ferramenta está na mão. */
function createHeldMaterial() {
  const held = new Map<Material, Material>();
  return (source: Material): Material => {
    let copy = held.get(source);
    if (!copy) {
      copy = source.clone();
      const shader = copy as ShaderMaterial;
      shader.defines = { ...shader.defines, HELD: '' };
      held.set(source, copy);
    }
    return copy;
  };
}

export function createFloorHeads(scene: Scene, models: ModelStore): Map<FloorToolKind, FloorHead> {
  const held = createHeldMaterial();
  const build = (kind: FloorToolKind): FloorHead => {
    const { model, widthMeters } = FLOOR_MODELS[kind];
    const root = models.getModel(model).clone();
    root.traverse((child) => {
      if (child instanceof Mesh && !Array.isArray(child.material))
        child.material = held(child.material);
    });
    const handle = root.getObjectByName('handle') ?? null;
    const socket = handle
      ? handle.position.clone()
      : new Box3().setFromObject(root).getCenter(root.position.clone());
    handle?.removeFromParent();
    root.visible = false;
    scene.add(root);
    if (handle) {
      handle.visible = false;
      scene.add(handle);
    }
    const setLevel = kind === 'machine' ? addBarRings(root) : () => {};
    return { head: root, handle, socket, modelWidthMeters: widthMeters, setLevel };
  };
  const kinds = [...new Set(FLOOR_TOOLS.map((tool) => tool.kind))];
  return new Map(kinds.map((kind) => [kind, build(kind)]));
}
