// A rachadura da marreta 20: corre pelo chão a partir da batida e some.
import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, type Scene } from 'three';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { CRACK_VIEW } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { getPlazaWaterMeters } from '#regras/agua/agua';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

const POINTS = CRACK_VIEW.segments + 1;
/** Dois triângulos por trecho. */
const PER_SEGMENT = 6;

export function createCrackView(scene: Scene) {
  const geometry = new BufferGeometry();
  const positions = new BufferAttribute(new Float32Array(POINTS * 2 * 3), 3);
  const index: number[] = [];
  for (let i = 0; i < CRACK_VIEW.segments; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geometry.setAttribute('position', positions);
  geometry.setIndex(index);
  const material = new MeshBasicMaterial({ color: CRACK_VIEW.color, side: 2 });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  let seconds = 0;

  function lay(state: GameState, x: number, y: number, z: number, yaw: number): void {
    const [forwardX, forwardZ] = [-Math.sin(yaw), -Math.cos(yaw)];
    const { ground } = dataOf(state);
    for (let i = 0; i < POINTS; i++) {
      const along = (i / CRACK_VIEW.segments) * MILESTONES.sledgehammer.crackMeters;
      const zig = (i % 2 === 0 ? -1 : 1) * CRACK_VIEW.zigzagMeters * (i === 0 ? 0 : 1);
      // Mais fina na ponta.
      const half = (CRACK_VIEW.widthMeters / 2) * (1 - i / POINTS);
      const px = x + forwardX * along - forwardZ * zig;
      const pz = z + forwardZ * along + forwardX * zig;
      const floor = Math.max(ground.heightAt(px, pz) ?? y, getPlazaWaterMeters(state));
      const py = floor + CRACK_VIEW.liftMeters;
      positions.setXYZ(i * 2, px - forwardZ * half, py, pz + forwardX * half);
      positions.setXYZ(i * 2 + 1, px + forwardZ * half, py, pz - forwardX * half);
    }
    positions.needsUpdate = true;
  }

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'crackRan') return;
      lay(state, event.x, event.y, event.z, event.yaw);
      seconds = 0;
      mesh.visible = true;
    },
    update(dtSeconds: number): void {
      if (!mesh.visible) return;
      seconds += dtSeconds;
      const share = Math.min(1, seconds / CRACK_VIEW.runSeconds);
      geometry.setDrawRange(0, Math.ceil(share * CRACK_VIEW.segments) * PER_SEGMENT);
      mesh.visible = seconds < CRACK_VIEW.staySeconds;
    },
  };
}
