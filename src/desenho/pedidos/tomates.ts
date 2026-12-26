// Os tomates soltos do pedido do Seu Jorge: a mesma esfera do caixote, numa instância só.
import { InstancedMesh, Matrix4, MeshBasicMaterial, type Object3D, SphereGeometry } from 'three';
import { REQUESTS, TOMATO_HUNT } from '#configuracao/pedidos/pedidos';
import type { GameState } from '#regras/partida/estado';
import { tomatoPicked } from '#regras/pedidos/tomates';
import { dataOf } from '#regras/regioes/dados-da-regiao';

const at = new Matrix4();

export function createRequestTomatoes(scene: Object3D) {
  const { radiusMeters, spots, color } = TOMATO_HUNT;
  const mesh = new InstancedMesh(
    new SphereGeometry(radiusMeters, 8, 6),
    new MeshBasicMaterial({ color }),
    spots.length,
  );
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  return (state: GameState): void => {
    const { request } = state.revival;
    mesh.visible = request.stage === 'accepted' && REQUESTS[request.rule]?.goal === 'tomatoes';
    if (!mesh.visible) return;
    let count = 0;
    for (const [index, [x, z]] of spots.entries()) {
      if (tomatoPicked(state, index)) continue;
      const y = dataOf(state).ground.heightAt(x, z) ?? 0;
      mesh.setMatrixAt(count, at.makeTranslation(x, y + radiusMeters, z));
      count += 1;
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
  };
}
