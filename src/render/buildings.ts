import { InstancedMesh, Matrix4, Mesh, type Object3D, type Scene } from 'three';
import { type Placement, REPEATED_PROPS } from '../config/plaza-layout';
import type { ModelStore } from './model-loader';
import { castShadows, freeze } from './static-object';

function placementMatrix({ x, y, z, rotationY }: Placement): Matrix4 {
  return new Matrix4().makeRotationY(rotationY).setPosition(x, y, z);
}

function instanceMeshes(model: Object3D, places: readonly Placement[]): InstancedMesh[] {
  model.updateMatrixWorld(true);
  const meshes: InstancedMesh[] = [];
  model.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const instanced = new InstancedMesh(child.geometry, child.material, places.length);
    for (const [index, place] of places.entries()) {
      instanced.setMatrixAt(index, placementMatrix(place).multiply(child.matrixWorld));
    }
    instanced.computeBoundingSphere();
    meshes.push(instanced);
  });
  return meshes;
}

/** Prédios, cones e lixeiras repetidos em volta. */
export function addRepeatedProps(scene: Scene, models: ModelStore): void {
  for (const { model, places } of REPEATED_PROPS) {
    for (const mesh of instanceMeshes(models.getModel(model), places)) {
      castShadows(mesh);
      freeze(mesh);
      scene.add(mesh);
    }
  }
}
