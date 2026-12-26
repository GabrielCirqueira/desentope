import {
  BoxGeometry,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { STREAM } from '#configuracao/ferramentas/comum/sensacao-na-mao';

const matrix = new Matrix4();
const position = new Vector3();
const size = new Vector3();
const rotation = new Quaternion();
const side = new Vector3();
const up = new Vector3();
const axis = new Vector3();
const WORLD_UP = new Vector3(0, 1, 0);

export interface SuctionStream {
  update(dtSeconds: number, mouth: Vector3 | null, from: Vector3, color: number): void;
}

/** Ponto da espiral: abre longe do bocal e fecha ao entrar. */
function place(progress: number, turn: number, from: Vector3, mouth: Vector3): Matrix4 {
  const eased = progress * progress;
  const angle = turn + progress * STREAM.turns * Math.PI * 2;
  const radius = STREAM.radiusMeters * (1 - eased);
  position.lerpVectors(from, mouth, eased);
  position.addScaledVector(side, Math.cos(angle) * radius);
  position.addScaledVector(up, Math.sin(angle) * radius);
  size.setScalar(STREAM.pieceMeters * (1 - eased * 0.8));
  return matrix.compose(position, rotation, size);
}

export function createSuctionStream(scene: Scene): SuctionStream {
  const material = new MeshLambertMaterial();
  const mesh = new InstancedMesh(new BoxGeometry(1, 0.4, 1), material, STREAM.pieces);
  mesh.visible = false;
  mesh.frustumCulled = false;
  scene.add(mesh);
  let time = 0;

  return {
    update(dtSeconds, mouth, from, color) {
      mesh.visible = mouth !== null;
      if (!mouth) return;
      time += dtSeconds;
      material.color.set(color);
      axis.subVectors(mouth, from).normalize();
      side.crossVectors(axis, WORLD_UP).normalize();
      up.crossVectors(side, axis);
      for (let i = 0; i < STREAM.pieces; i++) {
        const progress = (time / STREAM.seconds + i / STREAM.pieces) % 1;
        mesh.setMatrixAt(i, place(progress, i * 2.4, from, mouth));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
