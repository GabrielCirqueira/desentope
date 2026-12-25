import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  type Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
} from 'three';
import { MARKET_LIFE as LIFE } from '../config/market-life';
import { regionData } from '../sim/region-data';
import type { GameState } from '../sim/state';

const dummy = new Object3D();
const tint = new Color();

/** Bandeirinhas esticadas sobre as barracas: aparecem quando as 8 estão montadas. */
export function createMarketLife(group: Group) {
  const stalls = regionData('market')
    .repairs.map((repair, index) => ({ repair, index }))
    .filter(({ repair }) => repair.assemble && !repair.plant);
  const xs = stalls.map(({ repair }) => repair.x);
  const zs = stalls.map(({ repair }) => repair.z);
  const minX = Math.min(...xs) - LIFE.overhangMeters;
  const maxX = Math.max(...xs) + LIFE.overhangMeters;
  const z = zs.reduce((sum, value) => sum + value, 0) / Math.max(1, zs.length) - LIFE.behindMeters;
  const half = LIFE.flagMeters / 2;
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute([-half, 0, 0, half, 0, 0, 0, -LIFE.flagMeters, 0], 3),
  );
  const material = new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide });
  const mesh = new InstancedMesh(geometry, material, LIFE.flags);
  mesh.frustumCulled = false;
  mesh.visible = false;
  for (let i = 0; i < LIFE.flags; i++) {
    mesh.setColorAt(i, tint.setHex(LIFE.colors[i % LIFE.colors.length] ?? 0xffffff));
    const share = i / (LIFE.flags - 1);
    dummy.position.set(
      minX + (maxX - minX) * share,
      LIFE.heightMeters - LIFE.sagMeters * 4 * share * (1 - share),
      z,
    );
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  group.add(mesh);
  return {
    update(state: GameState): void {
      mesh.visible = stalls.every(({ index }) => state.revival.repaired[index] === true);
    },
    dispose(): void {
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}
