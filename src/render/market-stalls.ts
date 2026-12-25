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
import type { RegionId } from '../config/regions';
import { STALL_PERK } from '../config/regions';
import { LAWN, STALL_VIEW, TOMATOES } from '../config/reopening-view';
import { WATERING } from '../config/watering';
import { regionData } from '../sim/region-data';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';

interface Stall {
  model: Object3D;
  mark: Object3D;
  /** O gramado em volta das plantas: cresce quando elas ficam prontas. */
  lawn: Object3D | null;
  /** 0 (sem montar) a 1 (montada). */
  grow: number;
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
      topMeters * TOMATOES.topShare,
      Math.sin(angle) * TOMATOES.spreadMeters * ring,
    );
    model.add(tomato);
  }
}

/** O gramado nasce junto com a planta. */
function showLawn(stall: Stall): void {
  if (!stall.lawn) return;
  stall.lawn.visible = stall.grow > 0;
  stall.lawn.scale.setScalar(Math.max(0.001, stall.grow));
}

/** Plantas crescem inteiras e passam um pouco do tamanho; barracas crescem de baixo para cima. */
function showGrowth(stall: Stall, plant: boolean, watered: boolean): void {
  if (!plant) {
    stall.model.scale.y = Math.max(0.001, stall.grow);
    return;
  }
  const over = 1 + Math.sin(stall.grow * Math.PI) * STALL_VIEW.plantOvershoot;
  const bigger = watered ? 1 + WATERING.growthShare : 1;
  stall.model.scale.setScalar(Math.max(0.001, stall.grow * over * bigger));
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
    const lawn = rule.plant ? addLawn(group, rule.x, y, rule.z) : null;
    return { model, mark, lawn, grow: 0 };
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
        showLawn(stall);
        showGrowth(stall, plants[index] === true, state.watering.watered[index] === true);
        // A marca no chão some quando a barraca termina de crescer.
        stall.mark.visible = stall.grow < 1;
      }
    },
  };
}
