// As marcas do pedido no mundo (F19): o "!" sobre quem pede e o contorno pontilhado no chão.
import {
  CylinderGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
} from 'three';
import { RESIDENTS_VIEW } from '#configuracao/moradores/moradores-na-tela';
import { REQUEST_MARKS as MARKS } from '#configuracao/pedidos/cartao-do-pedido';
import { REQUESTS } from '#configuracao/pedidos/pedidos';
import { residentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

const dummy = new Object3D();

function createBang(scene: Object3D, paint: MeshBasicMaterial): Group {
  const { stemMeters, radiusMeters } = MARKS.bang;
  const stem = new Mesh(
    new CylinderGeometry(radiusMeters * 1.2, radiusMeters * 0.6, stemMeters, 8),
    paint,
  );
  stem.position.y = stemMeters / 2 + radiusMeters * 2.6;
  const dot = new Mesh(new SphereGeometry(radiusMeters, 8, 6), paint);
  const bang = new Group();
  bang.add(stem, dot);
  bang.visible = false;
  scene.add(bang);
  return bang;
}

/** Onde o contorno fica e que raio tem; nada quando não há pedido aceito. */
function markedSpot(state: GameState): { x: number; z: number; radius: number } | null {
  const { request } = state.revival;
  const rules = REQUESTS[request.rule];
  if (request.stage !== 'accepted' || !rules) return null;
  const target = state.targets[request.targetIndex];
  const zone = ['cleanZone', 'cleanDoor', 'cleanPlaces'].includes(rules.goal);
  if (!zone && target && request.targetIndex >= 0)
    return { x: target.x, z: target.z, radius: MARKS.ring.targetRadiusMeters };
  if (request.spotX === 0 && request.spotZ === 0) return null;
  const radius = zone ? rules.amount : MARKS.ring.targetRadiusMeters;
  return { x: request.spotX, z: request.spotZ, radius };
}

function drawRing(ring: InstancedMesh, radius: number, turn: number): void {
  const { dashes, dashShare, widthMeters } = MARKS.ring;
  const step = (Math.PI * 2) / dashes;
  for (let i = 0; i < dashes; i++) {
    const angle = i * step + turn;
    dummy.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    dummy.rotation.set(-Math.PI / 2, 0, -angle);
    dummy.scale.set(widthMeters, radius * step * dashShare, 1);
    dummy.updateMatrix();
    ring.setMatrixAt(i, dummy.matrix);
  }
  ring.instanceMatrix.needsUpdate = true;
}

export function createRequestMarks(scene: Object3D) {
  const paint = new MeshBasicMaterial({ color: MARKS.bang.color });
  // O "!" aparece por cima de árvore e parede: senão não se acha quem pede.
  const above = new MeshBasicMaterial({ color: MARKS.bang.color, depthTest: false });
  const bang = createBang(scene, above);
  for (const part of bang.children) part.renderOrder = 2;
  const ring = new InstancedMesh(new PlaneGeometry(1, 1), paint, MARKS.ring.dashes);
  ring.frustumCulled = false;
  ring.visible = false;
  scene.add(ring);
  let clock = 0;
  return {
    update(state: GameState, seconds: number): void {
      clock += seconds;
      const { request } = state.revival;
      const asking = request.stage === 'offered' && request.giver;
      const pose = asking ? residentPose(state, asking) : null;
      bang.visible = pose !== null;
      const ground = dataOf(state).ground;
      if (pose) {
        const bob = Math.sin(clock * RESIDENTS_VIEW.marker.bobHertz * Math.PI * 2);
        const y = (ground.heightAt(pose.x, pose.z) ?? 0) + MARKS.bang.heightMeters;
        bang.position.set(pose.x, y + bob * RESIDENTS_VIEW.marker.bobMeters, pose.z);
        const away = Math.hypot(state.player.x - pose.x, state.player.z - pose.z);
        bang.scale.setScalar(Math.min(MARKS.grow.max, Math.max(1, away / MARKS.grow.fromMeters)));
      }
      const spot = markedSpot(state);
      ring.visible = spot !== null;
      if (!spot) return;
      const y = (ground.heightAt(spot.x, spot.z) ?? 0) + MARKS.ring.liftMeters;
      ring.position.set(spot.x, y, spot.z);
      drawRing(ring, spot.radius, clock * MARKS.ring.turnRadiansPerSecond);
    },
  };
}
