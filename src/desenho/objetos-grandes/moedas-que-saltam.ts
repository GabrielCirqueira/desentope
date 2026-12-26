import { CylinderGeometry, InstancedMesh, MeshBasicMaterial, Object3D, type Scene } from 'three';
import { COIN_BURST } from '#configuracao/objetos-grandes/moedas-que-saltam';

const dummy = new Object3D();

/** Moedas que saltam e caem num ponto: uma conta só, sem guardar nada por moeda. */
export function createCoinBurst(scene: Scene) {
  const mesh = new InstancedMesh(
    new CylinderGeometry(
      COIN_BURST.radiusMeters,
      COIN_BURST.radiusMeters,
      COIN_BURST.thickMeters,
      10,
    ),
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
        // Cada moeda sobe com uma força: juntas elas fazem um chafariz, e não uma placa.
        const lift =
          COIN_BURST.lowestLiftShare + (1 - COIN_BURST.lowestLiftShare) * ((i * 7) % 11) * 0.1;
        const up =
          COIN_BURST.upMetersPerSecond * lift * time - 0.5 * COIN_BURST.gravity * time * time;
        dummy.position.set(
          x + Math.cos(angle) * reach,
          Math.max(0.05, y + up),
          z + Math.sin(angle) * reach,
        );
        dummy.rotation.set(time * COIN_BURST.spinRadiansPerSecond + i, angle, 0);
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
