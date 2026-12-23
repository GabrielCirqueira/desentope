import { Euler, InstancedMesh, Matrix4, Mesh, Quaternion, type Scene, Vector3 } from 'three';
import { SALE_VIEW } from '../config/interactions';
import { LAYERS } from '../config/layers';
import { TIMING } from '../config/timing';
import type { ModelStore } from './model-loader';

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const euler = new Euler();
const size = new Vector3();

/** Peças caindo na caçamba: no máximo 40, seja qual for a venda. */
export function createFallingPieces(scene: Scene, models: ModelStore, layerCount: number) {
  const kinds = LAYERS.slice(0, layerCount).map((layer) => {
    const meshes: InstancedMesh[] = [];
    models.getModel(layer.trashModels[0]).traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const mesh = new InstancedMesh(child.geometry, child.material, SALE_VIEW.maxPieces);
      mesh.frustumCulled = false;
      mesh.visible = false;
      meshes.push(mesh);
      scene.add(mesh);
    });
    return meshes;
  });
  const offsets = Array.from({ length: SALE_VIEW.maxPieces }, () => new Vector3());
  const target = new Vector3();
  let active: InstancedMesh[] = [];
  let count = 0;
  let elapsed = 0;

  const place = (index: number): void => {
    // As peças saem em fila, para a última chegar no fim da animação.
    const delay = (index / count) * (TIMING.saleAnimationSeconds - SALE_VIEW.fallSeconds);
    const t = (elapsed - delay) / SALE_VIEW.fallSeconds;
    const offset = offsets[index] ?? target;
    position.copy(target).add(offset);
    position.y += SALE_VIEW.fallMeters * (1 - t * t);
    size.setScalar(t > 0 && t < 1 ? SALE_VIEW.pieceScale : 0);
    rotation.setFromEuler(euler.set(t * 3 + index, index, t * 2));
    matrix.compose(position, rotation, size);
    for (const mesh of active) mesh.setMatrixAt(index, matrix);
  };

  return {
    start(layerIndex: number, pieces: number, dropPoint: Vector3): void {
      for (const mesh of active) mesh.visible = false;
      active = kinds[layerIndex] ?? [];
      count = Math.min(pieces, SALE_VIEW.maxPieces);
      elapsed = 0;
      target.copy(dropPoint);
      for (const offset of offsets) {
        const { x, z } = SALE_VIEW.scatterMeters;
        offset.set((Math.random() - 0.5) * x, 0, (Math.random() - 0.5) * z);
      }
      for (const mesh of active) {
        mesh.count = count;
        mesh.visible = true;
      }
    },
    update(dtSeconds: number): void {
      if (count === 0) return;
      elapsed += dtSeconds;
      for (let i = 0; i < count; i++) place(i);
      for (const mesh of active) mesh.instanceMatrix.needsUpdate = true;
      if (elapsed < TIMING.saleAnimationSeconds) return;
      for (const mesh of active) mesh.visible = false;
      count = 0;
    },
  };
}
