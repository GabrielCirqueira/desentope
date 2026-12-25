import { Group, type Object3D, type Scene } from 'three';
import { PLAZA_BASE } from '../config/layout';
import type { ModelName } from '../config/models';
import { REOPENING_VIEW as VIEW } from '../config/reopening-view';
import { REPAIR, REPAIRS } from '../config/repairs';
import { SHOP, SHOPS } from '../config/shops';
import type { GameEvent } from '../sim/events';
import { regionData } from '../sim/region-data';
import type { GameState } from '../sim/state';
import { addLayout } from './layout-view';
import type { ModelStore } from './model-loader';
import { createPlazaLife } from './plaza-life';
import { createPortals } from './portal-view';
import { createResidents, getResidentModels } from './residents-view';

/** Estas peças só existem na praça. */
const GROUND = regionData('plaza').ground;

/** Os modelos que este desenho pede, para a carga da abertura. */
export function getReopeningModels(): ModelName[] {
  return [
    'shop-closed',
    'fence-gate',
    'cone',
    'wheelbarrow',
    ...getResidentModels(),
    ...REPAIRS.flatMap((repair) => [repair.broken, repair.whole]),
    ...SHOPS.map((shop) => shop.open),
  ];
}

/** As fachadas do mapa que viram peças soltas, para o mapa não as juntar nos blocos. */
export function shopFacadeItems(): typeof PLAZA_BASE.items {
  return SHOPS.flatMap((shop) =>
    PLAZA_BASE.items.filter(
      (item) =>
        item.model.includes('building-shop') &&
        item.position[0] === shop.x &&
        item.position[2] === shop.z,
    ),
  );
}

interface Slot {
  group: Object3D;
}

function put(object: Object3D, x: number, y: number, z: number, rotationY: number): Object3D {
  object.position.set(x, y, z);
  object.rotation.y = rotationY;
  return object;
}

const clone = (models: ModelStore, name: ModelName): Object3D => models.getLightModel(name).clone();

interface RepairView extends Slot {
  broken: Object3D;
  whole: Object3D;
  /** Segundos da troca, de 0 a `swapSeconds`; -1 = ainda não começou. */
  swap: number;
  done: boolean;
}

interface ShopView extends Slot {
  facade: Object3D;
  closed: Object3D;
  open: Object3D;
  /** Tábuas caindo: tempo desde que saíram, ou -1. */
  plankFall: number[];
  posterFall: number;
}

function buildRepairs(scene: Scene, models: ModelStore): RepairView[] {
  return REPAIRS.map((rules) => {
    const y = GROUND.heightAt(rules.x, rules.z) ?? 0;
    const group = put(new Group(), rules.x, y, rules.z, rules.rotationY);
    const broken = clone(models, rules.broken);
    const whole = clone(models, rules.whole);
    whole.visible = false;
    group.add(broken, whole);
    scene.add(group);
    return { group, broken, whole, swap: -1, done: false };
  });
}

function buildShops(scene: Scene, models: ModelStore): ShopView[] {
  const facades = shopFacadeItems();
  return SHOPS.map((rules, index) => {
    const group = put(new Group(), rules.x, rules.y, rules.z, rules.rotationY);
    const item = facades[index];
    const facade = clone(
      models,
      (item?.model.replace(/^kit\//, '') ?? 'building-shop-blue') as ModelName,
    );
    const closed = clone(models, 'shop-closed');
    const open = clone(models, rules.open);
    open.visible = false;
    group.add(facade, closed, open);
    scene.add(group);
    return { group, facade, closed, open, plankFall: [-1, -1, -1], posterFall: -1 };
  });
}

function showRepair(view: RepairView, done: boolean, dt: number): void {
  if (done && !view.done) {
    view.done = true;
    view.swap = 0;
  }
  if (view.swap < 0) return;
  view.swap += dt;
  const t = Math.min(1, view.swap / REPAIR.swapSeconds);
  const shake = (1 - t) * Math.sin(view.swap * 90) * VIEW.shakeMeters;
  view.broken.position.x = shake;
  view.broken.scale.setScalar(1 - (1 - VIEW.brokenEndScale) * t);
  view.broken.visible = t < 1;
  view.whole.visible = t > 0.3;
  const k = Math.max(0, (t - 0.3) / 0.7);
  const scale =
    VIEW.wholeStartScale +
    (VIEW.wholeOvershootScale - VIEW.wholeStartScale) * Math.sin(k * Math.PI * 0.5);
  view.whole.scale.setScalar(k < 1 ? scale : 1);
  if (t >= 1) view.swap = -2;
}

function settleRepair(view: RepairView, done: boolean): void {
  if (!done) return;
  // Partida aberta com o conserto já feito: sem animação.
  view.done = true;
  view.broken.visible = false;
  view.whole.visible = true;
  view.swap = -2;
}

/** Valores de partida de uma peça, guardados na primeira vez para a animação voltar a eles. */
const baseY = new WeakMap<Object3D, number>();
const baseOf = (object: Object3D): number => {
  const known = baseY.get(object);
  if (known !== undefined) return known;
  baseY.set(object, object.position.y);
  return object.position.y;
};

function updatePlank(view: ShopView, k: number, planks: number, dt: number): void {
  const plank = view.closed.getObjectByName(`plank-${k + 1}`);
  if (!plank) return;
  if (planks > k && (view.plankFall[k] ?? -1) < 0) view.plankFall[k] = 0;
  const fall = view.plankFall[k] ?? -1;
  if (fall >= 0) view.plankFall[k] = fall + dt;
  const f = Math.min(1, Math.max(0, fall) / VIEW.plankFallSeconds);
  plank.visible = planks <= k || (fall >= 0 && f < 1);
  plank.position.y = baseOf(plank) - f * VIEW.plankFallMeters;
  plank.rotation.x = f * 1.2;
}

function updateDoorDetails(view: ShopView, planks: number, dt: number): void {
  const done3 = planks >= SHOP.planks;
  if (done3) view.posterFall = view.posterFall < 0 ? 0 : view.posterFall + dt;
  const poster = view.closed.getObjectByName('poster');
  if (poster) poster.visible = !done3 || view.posterFall < VIEW.posterFallSeconds;
  const mud = view.closed.getObjectByName('mud');
  if (mud) mud.position.y = baseOf(mud) - (done3 ? VIEW.mudSinkMeters : 0);
}

function updateShop(view: ShopView, state: GameState, index: number, dt: number): void {
  const revival = state.revival;
  const open = revival.shopOpen[index] === true;
  const planks = revival.shopPlanks[index] ?? 0;
  const holding = revival.holdKind === 'shop' && revival.holdIndex === index;
  view.facade.visible = !open && planks < SHOP.planks;
  view.open.visible = open || planks >= SHOP.planks;
  view.closed.visible = !open;
  for (let k = 0; k < SHOP.planks; k++) updatePlank(view, k, planks, dt);
  updateDoorDetails(view, planks, dt);
  const shutter = view.closed.getObjectByName('shutter');
  if (!shutter) return;
  const rise =
    planks >= SHOP.planks && holding ? Math.min(1, revival.holdSeconds / SHOP.shutterSeconds) : 0;
  shutter.scale.y = open ? 0.001 : Math.max(0.001, 1 - rise);
}

/** O mapa da praça, sem as 8 fachadas que viram loja, mais as peças soltas dos consertos e portas. */
export function addPlaza(scene: Scene, models: ModelStore): ReopeningView {
  addLayout(scene, models, PLAZA_BASE, new Set(shopFacadeItems()));
  const reopening = createReopening(scene, models);
  const residents = createResidents(scene, models);
  const life = createPlazaLife(scene);
  const portals = createPortals(scene, models);
  return {
    update(state, dt) {
      reopening.update(state, dt);
      residents.update(state, dt);
      life.update(state, dt);
      portals.update(state, dt);
    },
    react: life.react,
  };
}

export interface ReopeningView {
  update(state: GameState, dtSeconds: number): void;
  react(event: GameEvent, state: GameState): void;
}

/** Os 8 consertos e as 8 portas de loja: peças soltas, fora dos blocos juntados do mapa. */
export function createReopening(scene: Scene, models: ModelStore): ReopeningView {
  const repairs = buildRepairs(scene, models);
  const shops = buildShops(scene, models);
  let first = true;
  return {
    update(state, dt) {
      for (const [index, view] of repairs.entries()) {
        const done = state.revival.repaired[index] === true;
        // Na primeira vez o que já estava feito aparece pronto, sem a animação.
        if (first) settleRepair(view, done);
        showRepair(view, done, dt);
      }
      first = false;
      for (const [index, view] of shops.entries()) updateShop(view, state, index, dt);
    },
    react() {},
  };
}
