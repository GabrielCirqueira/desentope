// A muda crescendo: o corte sobe (o tronco aparece antes da copa), passa um pouco do tamanho e
// volta, e caem umas folhinhas.
import {
  Box3,
  DoubleSide,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  Plane,
  PlaneGeometry,
  Vector3,
} from 'three';
import { STALL_BUILD } from '#configuracao/feira/montagem-da-barraca';
import { PLANTING } from '#configuracao/parque/plantio';
import { clip } from '#desenho/feira/barraca-sendo-montada';

const size = new Vector3();
const dummy = new Object3D();

export interface PlantBuild {
  /** `seconds` desde o plantio; `scale` é o tamanho final (a regada é maior). */
  pose(seconds: number, scale: number): void;
  /** As folhas que caem, soltas no grupo da região. */
  update(dtSeconds: number): void;
  dispose(): void;
}

function createLeaves(x: number, y: number, z: number, heightMeters: number) {
  const { leaves } = PLANTING;
  const geometry = new PlaneGeometry(leaves.sizeMeters, leaves.sizeMeters * 0.6);
  const material = new MeshBasicMaterial({ color: leaves.color, side: DoubleSide });
  const mesh = new InstancedMesh(geometry, material, leaves.count);
  mesh.visible = false;
  mesh.frustumCulled = false;
  let time: number = leaves.seconds;
  return {
    mesh,
    fall(): void {
      time = 0;
      mesh.visible = true;
    },
    update(dtSeconds: number): void {
      if (!mesh.visible) return;
      time += dtSeconds;
      for (let i = 0; i < leaves.count; i++) {
        const angle = i * 2.4;
        const reach = leaves.spreadMeters * (0.35 + (i % 4) * 0.2);
        const start = heightMeters * (0.6 + (i % 5) * 0.08);
        const down = Math.max(leaves.floorMeters, start - leaves.fallMetersPerSecond * time);
        const sway = Math.sin(time * leaves.swayHertz * Math.PI * 2 + i) * leaves.swayMeters;
        dummy.position.set(
          x + Math.cos(angle) * reach + sway,
          y + down,
          z + Math.sin(angle) * reach,
        );
        dummy.rotation.set(Math.sin(time * 4 + i), angle, time * 2);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = time < leaves.seconds;
    },
    dispose(): void {
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}

export function createPlantBuild(group: Object3D, model: Object3D): PlantBuild {
  const groundY = model.position.y;
  new Box3().setFromObject(model).getSize(size);
  const heightMeters = size.y;
  const plane = new Plane(new Vector3(0, -1, 0), groundY + STALL_BUILD.openMeters);
  const materials = clip(model, plane);
  const leaves = createLeaves(model.position.x, groundY, model.position.z, heightMeters);
  group.add(leaves.mesh);
  let last: number | null = null;
  return {
    pose(seconds, scale) {
      const { riseSeconds, growSeconds, overshoot } = PLANTING;
      const rise = seconds / riseSeconds;
      plane.constant = groundY + (rise < 1 ? rise * heightMeters * scale : STALL_BUILD.openMeters);
      const settle = Math.min(
        1,
        Math.max(0, (seconds - riseSeconds) / (growSeconds - riseSeconds)),
      );
      model.scale.setScalar(scale * (1 + Math.sin(settle * Math.PI) * overshoot));
      // As folhas caem uma vez, quando a copa acaba de aparecer numa muda nova.
      if (last !== null && last < riseSeconds && seconds >= riseSeconds) leaves.fall();
      last = seconds;
    },
    update: leaves.update,
    dispose() {
      for (const material of materials) material.dispose();
      leaves.dispose();
    },
  };
}
