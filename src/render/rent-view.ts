// O aluguel que se vê (F15): moedas voam em arco da porta da loja até o contador de dinheiro.
import {
  CylinderGeometry,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  type PerspectiveCamera,
  type Scene,
  Vector3,
} from 'three';
import { COIN_BURST } from '#configuracao/objetos-grandes/moedas-que-saltam';
import { OPEN_SHOP } from '#configuracao/regioes/portoes-na-tela';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

const RENT = OPEN_SHOP.rent;
const dummy = new Object3D();
const from = new Vector3();
const to = new Vector3();

export function createRentView(scene: Scene, camera: PerspectiveCamera) {
  const geometry = new CylinderGeometry(
    COIN_BURST.radiusMeters,
    COIN_BURST.radiusMeters,
    COIN_BURST.thickMeters,
    10,
  );
  // Por cima de tudo: o caminho delas termina na tela, e não no mundo.
  const material = new MeshBasicMaterial({ color: COIN_BURST.color, depthTest: false });
  const mesh = new InstancedMesh(geometry, material, RENT.maxCoins);
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  scene.add(mesh);
  let time = 0;
  let coins = 0;

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'rentPaid') return;
      const shop = dataOf(state).shops[event.index];
      if (!shop) return;
      const out = OPEN_SHOP.keeperSpot[2];
      from.set(
        shop.x + Math.sin(shop.rotationY) * out,
        shop.y + RENT.fromMeters,
        shop.z + Math.cos(shop.rotationY) * out,
      );
      coins = Math.max(RENT.minCoins, Math.min(RENT.maxCoins, Math.ceil(event.money / 20)));
      time = 0;
      mesh.visible = true;
    },
    update(dtSeconds: number): void {
      if (!mesh.visible) return;
      time += dtSeconds;
      camera.updateMatrixWorld();
      const [across, up] = RENT.counterScreen;
      to.set(across, up, 0.5).unproject(camera).sub(camera.position);
      to.setLength(RENT.counterMeters).add(camera.position);
      for (let i = 0; i < RENT.maxCoins; i++) {
        const t = Math.max(0, Math.min(1, (time - i * RENT.gapSeconds) / RENT.flightSeconds));
        dummy.position.lerpVectors(from, to, t * t);
        dummy.position.y += Math.sin(Math.PI * t) * RENT.arcMeters;
        dummy.rotation.set(time * COIN_BURST.spinRadiansPerSecond + i, i, 0);
        dummy.scale.setScalar(i < coins && t > 0 && t < 1 ? 1 - 0.7 * t * t : 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = time < RENT.flightSeconds + coins * RENT.gapSeconds;
    },
  };
}
