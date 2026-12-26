import { Mesh, type Object3D } from 'three';

export function castShadows(object: Object3D): void {
  object.traverse((child) => {
    if (child instanceof Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

/** Objeto parado: calcula as matrizes uma vez e não recalcula a cada quadro. */
export function freeze(object: Object3D): void {
  object.updateMatrixWorld(true);
  object.traverse((child) => {
    child.matrixAutoUpdate = false;
  });
}
