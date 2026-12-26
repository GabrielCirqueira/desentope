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
import type { ModelName } from '#configuracao/cena/modelos';
import { SCALE_NEEDLE } from '#configuracao/feira/montagem-da-barraca';
import { MARKET_LIFE as LIFE, STALL_PROPS } from '#configuracao/feira/vida-da-feira';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';

const dummy = new Object3D();
const tint = new Color();

/** Uma caixa ou a balança ao lado da barraca, escondida até ela ficar pronta. */
function placeProp(
  models: ModelStore,
  name: ModelName,
  x: number,
  z: number,
  offset: readonly [number, number],
  facing = 0,
): Object3D {
  const item = models.getLightModel(name).clone();
  item.position.set(
    x + offset[0],
    regionData('market').ground.heightAt(x + offset[0], z + offset[1]) ?? 0,
    z + offset[1],
  );
  item.rotation.y = facing;
  item.visible = false;
  return item;
}

/** Bandeirinhas esticadas sobre as barracas: aparecem quando as 8 estão montadas. */
export function createMarketLife(group: Group, models: ModelStore) {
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
  const props = stalls.map(({ repair, index }) => {
    const items = [
      placeProp(models, STALL_PROPS.crate, repair.x, repair.z, STALL_PROPS.crateOffset),
      placeProp(models, STALL_PROPS.scale, repair.x, repair.z, STALL_PROPS.scaleOffset),
      placeProp(
        models,
        STALL_PROPS.vendors[index % STALL_PROPS.vendors.length] ?? 'baker',
        repair.x,
        repair.z,
        STALL_PROPS.vendorOffset,
        Math.PI,
      ),
    ];
    group.add(...items);
    const needle = items[1]?.getObjectByName('needle');
    return { index, items, needle };
  });
  let clock = 0;
  return {
    update(state: GameState, seconds: number): void {
      clock += seconds;
      // O ponteiro da balança treme.
      const wave = Math.sin(clock * SCALE_NEEDLE.hertz * Math.PI * 2);
      for (const [index, { needle }] of props.entries()) {
        if (needle) needle.rotation.z = wave * SCALE_NEEDLE.radians * (index % 2 ? 1 : -0.6);
      }
      mesh.visible = stalls.every(({ index }) => state.revival.repaired[index] === true);
      for (const { index, items } of props) {
        for (const item of items) item.visible = state.revival.repaired[index] === true;
      }
    },
    dispose(): void {
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}
