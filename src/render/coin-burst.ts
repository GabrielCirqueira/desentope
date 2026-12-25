import { InstancedMesh, MeshBasicMaterial, Object3D, type Scene, SphereGeometry } from 'three';
import { COIN_BURST } from '../config/coin-burst';

const dummy = new Object3D();

/** Moedas que saltam e caem num ponto: uma conta só, sem guardar nada por moeda. */
export function createCoinBurst(scene: Scene) {
  const mesh = new InstancedMesh(
    new SphereGeometry(COIN_BURST.radiusMeters, 6, 4),
    new MeshBasicMaterial({ color: COIN_BURST.color }),
    COIN_BURST.count,
  );
  mesh.visible = false;
  mesh.frustumCulled = false;
  scene.add(mesh);
  let time: number = COIN_BURST.seconds;
  let x = 0;
  let y = 0;
  let z = 0;
  return {
    burst(atX: number, atY: number, atZ: number): void {
      x = atX;
      y = atY + COIN_BURST.startHeightMeters;
      z = atZ;
      time = 0;
      mesh.visible = true;
    },
    update(dtSeconds: number): void {
      if (!mesh.visible) return;
      time += dtSeconds;
      for (let i = 0; i < COIN_BURST.count; i++) {
        const angle = i * 2.4;
        const reach = COIN_BURST.spreadMeters * ((i % 5) / 5 + 0.3) * time;
        const up = COIN_BURST.upMetersPerSecond * time - 0.5 * COIN_BURST.gravity * time * time;
        dummy.position.set(
          x + Math.cos(angle) * reach,
          Math.max(0.05, y + up),
          z + Math.sin(angle) * reach,
        );
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = time < COIN_BURST.seconds;
    },
    dispose(): void {
      scene.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as MeshBasicMaterial).dispose();
      mesh.dispose();
    },
  };
}
