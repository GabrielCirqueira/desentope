// As barracas da feira (tópico 188): um retângulo pintado no chão onde falta montar; montada, ela
// cresce de baixo para cima. Fica no grupo da região, que se solta ao sair dela.

import {
  Box3,
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  SphereGeometry,
  Vector3,
} from 'three';
import { STALL_BUILD } from '#configuracao/feira/montagem-da-barraca';
import { PLANTING } from '#configuracao/parque/plantio';
import { WATERING } from '#configuracao/parque/rega';
import { LAWN, STALL_VIEW } from '#configuracao/regioes/portoes-na-tela';
import type { RegionId } from '#configuracao/regioes/regioes';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createStallBuild, type StallBuild } from '#desenho/feira/barraca-sendo-montada';
import { createPlantBuild, type PlantBuild } from '#desenho/parque/planta-crescendo';
import type { GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';

interface Stall {
  model: Object3D;
  mark: Object3D;
  /** O gramado em volta das plantas: cresce quando elas ficam prontas. */
  lawn: Object3D | null;
  /** 0 (sem montar) a 1 (montada). */
  grow: number;
  /** A barraca é montada em etapas; a planta cresce. */
  build: StallBuild | null;
  plant: PlantBuild | null;
  /** Quanto leva para ficar pronta. */
  seconds: number;
}

const size = new Vector3();

/** Um disco verde com pontinhos de flor no chão, em volta de uma planta. */
function addLawn(group: Group, x: number, y: number, z: number): Object3D {
  const lawn = new Group();
  lawn.position.set(x, y + LAWN.liftMeters, z);
  const disc = new Mesh(
    new CircleGeometry(LAWN.radiusMeters, 20),
    new MeshBasicMaterial({
      color: LAWN.color,
      transparent: true,
      opacity: LAWN.opacity,
      depthWrite: false,
    }),
  );
  disc.rotation.x = -Math.PI / 2;
  lawn.add(disc);
  const bud = new SphereGeometry(LAWN.flowerRadiusMeters, 6, 4);
  for (let i = 0; i < LAWN.flowers; i++) {
    const angle = (i / LAWN.flowers) * Math.PI * 2 + x;
    const flower = new Mesh(
      bud,
      new MeshBasicMaterial({ color: LAWN.flowerColors[i % LAWN.flowerColors.length] ?? 0xffffff }),
    );
    flower.position.set(
      Math.cos(angle) * LAWN.radiusMeters * 0.6,
      0.05,
      Math.sin(angle) * LAWN.radiusMeters * 0.6,
    );
    lawn.add(flower);
  }
  lawn.visible = false;
  group.add(lawn);
  return lawn;
}

/** O gramado nasce junto com a planta. */
function showLawn(stall: Stall): void {
  if (!stall.lawn) return;
  stall.lawn.visible = stall.grow > 0;
  stall.lawn.scale.setScalar(Math.max(0.001, stall.grow));
}

/** Plantas crescem da terra; barracas sobem em etapas. */
function showGrowth(stall: Stall, watered: boolean): void {
  stall.build?.pose(stall.grow * stall.seconds);
  stall.plant?.pose(stall.grow * stall.seconds, watered ? 1 + WATERING.growthShare : 1);
}

export function createStallsView(group: Group, models: ModelStore, region: RegionId) {
  const rules = regionData(region).repairs.filter((repair) => repair.assemble);
  const geometry = new PlaneGeometry(1, 1);
  const material = new MeshBasicMaterial({ color: STALL_VIEW.markColor });
  const dirt = new MeshBasicMaterial({ color: STALL_VIEW.dirtColor });
  const ground = regionData(region).ground;
  const stalls: Stall[] = rules.map((rule) => {
    const model = models.getLightModel(rule.whole).clone();
    const y = ground.heightAt(rule.x, rule.z) ?? 0;
    model.position.set(rule.x, y, rule.z);
    model.rotation.y = rule.rotationY;
    model.visible = false;
    new Box3().setFromObject(model).getSize(size);
    const mark = new Mesh(geometry, rule.plant ? dirt : material);
    mark.rotation.x = -Math.PI / 2;
    mark.rotation.z = rule.rotationY;
    mark.scale.set(size.x * STALL_VIEW.markShare, size.z * STALL_VIEW.markShare, 1);
    mark.position.set(rule.x, y + STALL_VIEW.markLiftMeters, rule.z);
    const build = rule.plant ? null : createStallBuild(model, rule.whole, y);
    const plant = rule.plant ? createPlantBuild(group, model) : null;
    const seconds = rule.plant ? PLANTING.growSeconds : STALL_BUILD.seconds;
    group.add(model, mark);
    const lawn = rule.plant ? addLawn(group, rule.x, y, rule.z) : null;
    return { model, mark, lawn, grow: 0, build, plant, seconds };
  });
  // Cada partida aberta traz uma lista de alvos nova: o que já está montado não se monta de novo.
  let loaded: GameState['targets'] | null = null;
  return {
    dispose(): void {
      for (const stall of stalls) {
        stall.build?.dispose();
        stall.plant?.dispose();
      }
    },
    update(state: GameState, dt: number): void {
      const fresh = loaded !== state.targets;
      loaded = state.targets;
      for (const [index, stall] of stalls.entries()) {
        const done = state.revival.repaired[index] === true;
        const step = ((done ? 1 : -1) * dt) / stall.seconds;
        stall.grow = fresh ? Number(done) : Math.min(1, Math.max(0, stall.grow + step));
        stall.model.visible = stall.grow > 0;
        stall.plant?.update(dt);
        showLawn(stall);
        showGrowth(stall, state.watering.watered[index] === true);
        // A marca no chão some quando a barraca termina de crescer.
        stall.mark.visible = stall.grow < 1;
      }
    },
  };
}
