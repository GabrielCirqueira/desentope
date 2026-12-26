import {
  Box3,
  Color,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  type Object3D,
  type Scene,
} from 'three';
import { COAT } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

export interface InstancePoolOptions {
  castShadow: boolean;
  /** Camada de desenho: o que é pequeno fica fora do reflexo da água. */
  layer?: number | undefined;
  /** Material próprio (a sujeira usa um com deslocamento de profundidade). */
  material?: Material | undefined;
  /** Monte: a cor da instância guarda o realce e a altura da lama, não uma cor. */
  coated?: boolean;
}

/**
 * Reserva de instâncias de um modelo. Nasce cheia de espaço e nunca cresce: cada dono (alvo)
 * ocupa um lugar, e trocar de posição ou sair não cria objeto.
 */
export interface InstancePool {
  readonly count: number;
  has(owner: number): boolean;
  /** Põe o dono na reserva, ou só atualiza a posição dele se já estiver. */
  put(owner: number, matrix: Matrix4): void;
  remove(owner: number): void;
  /** Clareia a instância do dono (e volta ao normal a anterior). `-1` apaga o realce. */
  setLit(owner: number, brightness: number): void;
  /** Até que altura, em metros, o dono está coberto de lama. */
  setCoat(owner: number, meters: number): void;
  /** A altura do modelo, em metros. */
  readonly heightMeters: number;
  clear(): void;
  dispose(): void;
}

const slotMatrix = new Matrix4();
const tint = new Color();

function createMeshes(
  source: Object3D,
  capacity: number,
  options: InstancePoolOptions,
): { meshes: InstancedMesh[]; parts: Matrix4[] } {
  const meshes: InstancedMesh[] = [];
  const parts: Matrix4[] = [];
  source.updateMatrixWorld(true);
  source.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const mesh = new InstancedMesh(child.geometry, options.material ?? child.material, capacity);
    // A vista é testada alvo por alvo, em targets-view: o volume único seria o da praça toda.
    mesh.frustumCulled = false;
    mesh.castShadow = options.castShadow;
    mesh.layers.set(options.layer ?? 0);
    mesh.visible = false;
    // A cor por instância nasce junto, em branco: criá-la só no primeiro realce recompilaria o material.
    mesh.setColorAt(0, tint.setScalar(1));
    meshes.push(mesh);
    parts.push(child.matrixWorld.clone());
  });
  return { meshes, parts };
}

function writeSlot(meshes: InstancedMesh[], parts: Matrix4[], slot: number, matrix: Matrix4): void {
  for (const [i, mesh] of meshes.entries()) {
    const part = parts[i];
    if (part) mesh.setMatrixAt(slot, slotMatrix.multiplyMatrices(matrix, part));
  }
}

/** Muda o realce; no monte, a altura da lama continua. */
function paintSlot(
  meshes: InstancedMesh[],
  slot: number,
  brightness: number,
  coated: boolean,
): void {
  for (const mesh of meshes) {
    if (coated) {
      mesh.getColorAt(slot, tint);
      tint.r = brightness;
    } else tint.setScalar(brightness);
    mesh.setColorAt(slot, tint);
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
}

/** Leva a matriz e a cor de um lugar para outro. */
function copyMeshSlot(meshes: InstancedMesh[], from: number, to: number): void {
  for (const mesh of meshes) {
    mesh.getMatrixAt(from, slotMatrix);
    mesh.setMatrixAt(to, slotMatrix);
    mesh.getColorAt(from, tint);
    mesh.setColorAt(to, tint);
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
}

export function createInstancePool(
  scene: Scene,
  source: Object3D,
  capacity: number,
  owners: number,
  options: InstancePoolOptions,
): InstancePool {
  const { meshes, parts } = createMeshes(source, capacity, options);
  const slotOf = new Int32Array(owners).fill(-1);
  const ownerAt = new Int32Array(capacity).fill(-1);
  let count = 0;
  for (const mesh of meshes) scene.add(mesh);

  const write = (slot: number, matrix: Matrix4): void => writeSlot(meshes, parts, slot, matrix);
  const paint = (slot: number, brightness: number): void =>
    paintSlot(meshes, slot, brightness, options.coated ?? false);
  const copySlot = (from: number, to: number): void => copyMeshSlot(meshes, from, to);
  const heightMeters = new Box3().setFromObject(source).max.y;
  let lit = -1;
  const publish = (): void => {
    for (const mesh of meshes) {
      mesh.count = count;
      mesh.visible = count > 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    get count() {
      return count;
    },
    has: (owner) => (slotOf[owner] ?? -1) >= 0,
    put(owner, matrix) {
      let slot = slotOf[owner] ?? -1;
      if (slot < 0) {
        if (count >= capacity) throw new Error(`Reserva cheia: ${capacity} lugares`);
        slot = count++;
        slotOf[owner] = slot;
        ownerAt[slot] = owner;
      }
      write(slot, matrix);
      publish();
    },
    heightMeters,
    setCoat(owner, meters) {
      const slot = slotOf[owner] ?? -1;
      if (slot < 0) return;
      for (const mesh of meshes) {
        mesh.getColorAt(slot, tint);
        tint.g = Math.min(1, meters / COAT.fullMeters);
        mesh.setColorAt(slot, tint);
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    },
    setLit(owner, brightness) {
      const slot = owner >= 0 ? (slotOf[owner] ?? -1) : -1;
      const wanted = slot >= 0 ? owner : -1;
      if (wanted === lit) return;
      const before = lit >= 0 ? (slotOf[lit] ?? -1) : -1;
      if (before >= 0) paint(before, 1);
      lit = wanted;
      if (slot >= 0) paint(slot, brightness);
    },
    remove(owner) {
      const slot = slotOf[owner] ?? -1;
      if (slot < 0) return;
      const last = count - 1;
      const mover = ownerAt[last] ?? -1;
      if (slot !== last && mover >= 0) {
        // O último ocupa o lugar vago: a reserva fica sempre compacta.
        copySlot(last, slot);
        ownerAt[slot] = mover;
        slotOf[mover] = slot;
      }
      ownerAt[last] = -1;
      slotOf[owner] = -1;
      // O lugar de quem sai volta ao branco, para o próximo dono não herdar o realce.
      if (owner === lit) lit = -1;
      paint(last, 1);
      count = last;
      publish();
    },
    clear() {
      const litSlot = lit >= 0 ? (slotOf[lit] ?? -1) : -1;
      if (litSlot >= 0) paint(litSlot, 1);
      lit = -1;
      slotOf.fill(-1);
      ownerAt.fill(-1);
      count = 0;
      publish();
    },
    dispose() {
      for (const mesh of meshes) {
        scene.remove(mesh);
        mesh.dispose();
      }
      // O material próprio é nosso; o da paleta é de quem carregou o modelo.
      options.material?.dispose();
    },
  };
}
