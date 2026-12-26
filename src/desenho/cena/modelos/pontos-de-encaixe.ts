// Lê os pontos de encaixe que vêm dentro dos modelos.
import { type Object3D, Quaternion, Vector3 } from 'three';

export interface Lugar {
  position: Vector3;
  giro: Quaternion;
}

export function pegarLugares(modelo: Object3D): Map<string, Lugar> {
  modelo.updateMatrixWorld(true);
  const lugares = new Map<string, Lugar>();
  modelo.traverse((objeto) => {
    if (objeto === modelo || objeto.type !== 'Object3D') return;
    lugares.set(objeto.name, {
      position: objeto.getWorldPosition(new Vector3()),
      giro: objeto.getWorldQuaternion(new Quaternion()),
    });
  });
  return lugares;
}
