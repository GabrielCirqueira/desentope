import { type Object3D, Quaternion, Vector3 } from 'three';

export interface Slot {
  position: Vector3;
  rotation: Quaternion;
}

/** Nós vazios de um modelo, com posição e rotação em relação à base dele. */
export function getSlots(model: Object3D): Map<string, Slot> {
  model.updateMatrixWorld(true);
  const slots = new Map<string, Slot>();
  model.traverse((object) => {
    // Malhas e grupos de malhas têm outro tipo; os vazios são Object3D puros.
    if (object === model || object.type !== 'Object3D') return;
    slots.set(object.name, {
      position: object.getWorldPosition(new Vector3()),
      rotation: object.getWorldQuaternion(new Quaternion()),
    });
  });
  return slots;
}
