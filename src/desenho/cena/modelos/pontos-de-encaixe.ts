import { type Object3D, Quaternion, Vector3 } from 'three';

export interface Slot {
  position: Vector3;
  rotation: Quaternion;
}

export function getSlots(model: Object3D): Map<string, Slot> {
  model.updateMatrixWorld(true);
  const slots = new Map<string, Slot>();
  model.traverse((object) => {
    if (object === model || object.type !== 'Object3D') return;
    slots.set(object.name, {
      position: object.getWorldPosition(new Vector3()),
      rotation: object.getWorldQuaternion(new Quaternion()),
    });
  });
  return slots;
}
