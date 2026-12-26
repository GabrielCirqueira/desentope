// Ajudas para objetos que não se mexem e para as sombras.
import { Mesh, type Object3D } from 'three';

export function lancarSombras(objeto: Object3D): void {
  objeto.traverse((filho) => {
    if (filho instanceof Mesh) {
      filho.castShadow = true;
      filho.receiveShadow = true;
    }
  });
}

/** Objeto parado: calcula as matrizes uma vez e não recalcula a cada quadro. */
export function congelamento(objeto: Object3D): void {
  objeto.updateMatrixWorld(true);
  objeto.traverse((filho) => {
    filho.matrixAutoUpdate = false;
  });
}
