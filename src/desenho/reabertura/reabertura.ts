import { Group, Mesh, type Object3D, type Scene } from 'three';
import type { ModelName } from '#configuracao/cena/modelos';
import { REPAIR, REPAIRS } from '#configuracao/reabertura/consertos';
import { SHOP, SHOPS } from '#configuracao/reabertura/lojas';
import { PLAZA_BASE } from '#configuracao/regioes/mapa';
import { REOPENING_VIEW as VIEW } from '#configuracao/regioes/portoes-na-tela';
import { batchRepeated, createBatch } from '#desenho/cena/instancias/pecas-em-lote';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createResidents, getResidentModels } from '#desenho/moradores/moradores';
import { createPlazaLife } from '#desenho/praca/praca-viva';
import { createOpenShops, type OpenShop } from '#desenho/reabertura/loja-aberta';
import { createShopDoor, type ShopDoor, updateShopDoor } from '#desenho/reabertura/porta-da-loja';
import { addLayout } from '#desenho/regioes/mapa';
import { createPortals, getPortalModels, portalHiddenItems } from '#desenho/regioes/portoes';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { regionData } from '#regras/regioes/dados-da-regiao';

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
    'tree',
    'car',
    'man',
    'grandma',
    'kid',
    ...SHOPS.map((shop) => shop.open),
    ...getPortalModels(),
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
  open: Object3D;
  door: ShopDoor;
  life: OpenShop;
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

function buildShops(
  scene: Scene,
  models: ModelStore,
  openShops: ReturnType<typeof createOpenShops>,
): ShopView[] {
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
    const life = openShops.build(group, index);
    return { group, facade, open, door: createShopDoor(closed), life };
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

function updateShop(
  view: ShopView,
  state: GameState,
  index: number,
  settled: boolean,
  dt: number,
): void {
  const revival = state.revival;
  const open = revival.shopOpen[index] === true;
  const planks = open ? SHOP.planks : (revival.shopPlanks[index] ?? 0);
  const holding = revival.holdKind === 'shop' && revival.holdIndex === index;
  view.facade.visible = !open && planks < SHOP.planks;
  view.open.visible = open || planks >= SHOP.planks;
  const rising = planks >= SHOP.planks && holding;
  const rise = open ? 1 : rising ? Math.min(1, revival.holdSeconds / SHOP.shutterSeconds) : 0;
  updateShopDoor(view.door, planks, rise, settled, dt);
}

/** O mapa da praça, sem as 8 fachadas que viram loja, mais as peças soltas dos consertos e portas. */
export function addPlaza(scene: Scene, models: ModelStore): ReopeningView {
  addLayout(scene, models, PLAZA_BASE, new Set([...shopFacadeItems(), ...portalHiddenItems()]));
  const reopening = createReopening(scene, models);
  const residents = createResidents(scene, models);
  const life = createPlazaLife(scene, models);
  const portals = createPortals(scene, models);
  return {
    update(state, dt) {
      reopening.update(state, dt);
      residents.update(state, dt);
      life.update(state, dt);
      portals.update(state, dt);
    },
    react(event, state) {
      life.react(event, state);
      residents.react(event);
    },
  };
}

export interface ReopeningView {
  update(state: GameState, dtSeconds: number): void;
  react(event: GameEvent, state: GameState): void;
}

/** Cada tipo de peça das portas fechadas vira uma chamada de desenho para as 8 lojas. */
function batchDoors(scene: Scene, shops: readonly ShopView[]) {
  const names = ['plank-1', 'plank-2', 'plank-3', 'poster', 'mud', 'shutter'];
  const loose = names.map((name) => {
    const parts = shops.map((shop) => shop.door.closed.getObjectByName(name));
    return createBatch(
      scene,
      parts.filter((part): part is Mesh => part instanceof Mesh),
    );
  });
  // Depois das soltas: o que se repete nas fachadas, nos batentes e nas lojas abertas.
  return [
    ...loose,
    ...batchRepeated(
      scene,
      shops.map((shop) => shop.group),
    ),
  ];
}

/** Os 8 consertos e as 8 portas de loja: peças soltas, fora dos blocos juntados do mapa. */
export function createReopening(scene: Scene, models: ModelStore): ReopeningView {
  const repairs = buildRepairs(scene, models);
  const openShops = createOpenShops(models);
  const shops = buildShops(scene, models, openShops);
  const batches = batchDoors(scene, shops);
  let first = true;
  return {
    update(state, dt) {
      for (const [index, view] of repairs.entries()) {
        const done = state.revival.repaired[index] === true;
        // Na primeira vez o que já estava feito aparece pronto, sem a animação.
        if (first) settleRepair(view, done);
        showRepair(view, done, dt);
      }
      openShops.tick(dt);
      for (const [index, view] of shops.entries()) {
        updateShop(view, state, index, first, dt);
        const rent = state.revival.rentSeconds[index] ?? 0;
        openShops.update(view.life, state.revival.shopOpen[index] === true, rent);
      }
      first = false;
      for (const batch of batches) batch.update();
    },
    react() {},
  };
}
