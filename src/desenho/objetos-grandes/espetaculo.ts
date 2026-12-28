// Um punhado de peças que voa uma vez e some.

import {
  type BufferGeometry,
  InstancedMesh,
  type MeshBasicMaterial,
  type PerspectiveCamera,
  type Scene,
} from 'three';
import { limitarPedaco } from '#desenho/ferramentas/golpe/longe-da-camera';
import { provisorio } from '#desenho/objetos-grandes/peca-provisoria';

type Pose = (i: number, segundos: number) => void;

export function criarEspetaculo(
  cena: Scene,
  camera: PerspectiveCamera,
  geometria: BufferGeometry,
  material: MeshBasicMaterial,
  quantidade: number,
  vidaEmSegundos: number,
  pose: Pose,
) {
  const malha = new InstancedMesh(geometria, material, quantidade);
  malha.visible = false;
  malha.frustumCulled = false;
  cena.add(malha);
  geometria.computeBoundingSphere();
  const medida = (geometria.boundingSphere?.radius ?? 0) * 2;
  const origem = { x: 0, y: 0, z: 0 };
  let tempo = vidaEmSegundos;
  return {
    malha,
    origem,
    correndo: () => tempo < vidaEmSegundos,
    comecar(x: number, y: number, z: number): void {
      Object.assign(origem, { x, y, z });
      tempo = 0;
      malha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (!malha.visible) return;
      tempo += dtEmSegundos;
      for (let i = 0; i < quantidade; i++) {
        provisorio.scale.setScalar(1);
        provisorio.rotation.set(0, 0, 0);
        pose(i, tempo);
        limitarPedaco(provisorio.position, provisorio.scale, medida, camera);
        provisorio.updateMatrix();
        malha.setMatrixAt(i, provisorio.matrix);
      }
      malha.instanceMatrix.needsUpdate = true;
      malha.visible = tempo < vidaEmSegundos;
    },
    dispose(): void {
      cena.remove(malha);
      geometria.dispose();
      material.dispose();
      malha.dispose();
    },
  };
}
