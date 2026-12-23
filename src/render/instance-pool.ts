import { InstancedMesh, type Material, Matrix4, Mesh, type Object3D, type Scene } from 'three';

export interface InstancePoolOptions {
  castShadow: boolean;
  /** Material próprio (a sujeira usa um com deslocamento de profundidade). */
  material?: Material | undefined;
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
  clear(): void;
  dispose(): void;
}

const slotMatrix = new Matrix4();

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
    mesh.visible = false;
    meshes.push(mesh);
    parts.push(child.matrixWorld.clone());
  });
  return { meshes, parts };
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

  const write = (slot: number, matrix: Matrix4): void => {
    for (const [i, mesh] of meshes.entries()) {
      const part = parts[i];
      if (part) mesh.setMatrixAt(slot, slotMatrix.multiplyMatrices(matrix, part));
    }
  };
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
    remove(owner) {
      const slot = slotOf[owner] ?? -1;
      if (slot < 0) return;
      const last = count - 1;
      const mover = ownerAt[last] ?? -1;
      if (slot !== last && mover >= 0) {
        // O último ocupa o lugar vago: a reserva fica sempre compacta.
        for (const mesh of meshes) {
          mesh.getMatrixAt(last, slotMatrix);
          mesh.setMatrixAt(slot, slotMatrix);
        }
        ownerAt[slot] = mover;
        slotOf[mover] = slot;
      }
      ownerAt[last] = -1;
      slotOf[owner] = -1;
      count = last;
      publish();
    },
    clear() {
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
