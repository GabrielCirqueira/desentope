// As barracas da feira (tópico 188): um retângulo pintado no chão onde falta montar; montada, ela
// cresce de baixo para cima. Fica no grupo da região, que se solta ao sair dela.

import {
  Box3,
  type Group,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  SphereGeometry,
  Vector3,
} from 'three';
import type { RegionId } from '../config/regions';
import { STALL_PERK } from '../config/regions';
import { STALL_VIEW, TOMATOES } from '../config/reopening-view';
import { WATERING } from '../config/watering';
import { regionData } from '../sim/region-data';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';

interface Stall {
  model: Object3D;
  mark: Object3D;
  /** 0 (sem montar) a 1 (montada). */
  grow: number;
}

const size = new Vector3();

/** Algumas esferas vermelhas sobre o tampo: crescem junto com a barraca, por serem filhas dela. */
function addTomatoes(model: Object3D, topMeters: number): void {
  const geometry = new SphereGeometry(TOMATOES.radiusMeters, 8, 6);
  const material = new MeshBasicMaterial({ color: TOMATOES.color });
  for (let i = 0; i < TOMATOES.count; i++) {
    const angle = (i / TOMATOES.count) * Math.PI * 2;
    const ring = i % 2 === 0 ? 1 : 0.5;
    const tomato = new Mesh(geometry, material);
    tomato.position.set(
      Math.cos(angle) * TOMATOES.spreadMeters * ring,
      topMeters * 0.62,
      Math.sin(angle) * TOMATOES.spreadMeters * ring,
    );
    model.add(tomato);
  }
}

export function createStallsView(group: Group, models: ModelStore, region: RegionId) {
  const rules = regionData(region).repairs.filter((repair) => repair.assemble);
  const geometry = new PlaneGeometry(1, 1);
  const material = new MeshBasicMaterial({ color: STALL_VIEW.markColor });
  const dirt = new MeshBasicMaterial({ color: STALL_VIEW.dirtColor });
  const ground = regionData(region).ground;
  const plants = rules.map((rule) => rule.plant === true);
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
    if (rule.slotId === TOMATOES.slotId) addTomatoes(model, size.y);
    group.add(model, mark);
    return { model, mark, grow: 0 };
  });
  return {
    update(state: GameState, dt: number): void {
      for (const [index, stall] of stalls.entries()) {
        const done = state.revival.repaired[index] === true;
        stall.grow = Math.min(
          1,
          Math.max(0, stall.grow + ((done ? 1 : -1) * dt) / STALL_PERK.growSeconds),
        );
        stall.model.visible = stall.grow > 0;
        // Plantas crescem inteiras e passam um pouco do tamanho; barracas crescem de baixo para cima.
        if (plants[index]) {
          const k = stall.grow;
          const over = 1 + Math.sin(k * Math.PI) * STALL_VIEW.plantOvershoot;
          const bigger = state.watering.watered[index] ? 1 + WATERING.growthShare : 1;
          stall.model.scale.setScalar(Math.max(0.001, k * over * bigger));
        } else stall.model.scale.y = Math.max(0.001, stall.grow);
        // A marca no chão some quando a barraca termina de crescer.
        stall.mark.visible = stall.grow < 1;
      }
    },
  };
}
