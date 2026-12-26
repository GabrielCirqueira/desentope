import { type BufferGeometry, type Material, Matrix4, Mesh, type Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ModelName } from '#configuracao/cena/modelos';
import { DRAW } from '#configuracao/qualidade/distancia-de-desenho';
import {
  LAYOUT_BLOCK_METERS,
  type Layout,
  type LayoutItem,
  UNGROUPED_MODELS,
} from '#configuracao/regioes/mapa';
import type { RegionId } from '#configuracao/regioes/regioes';
import { setOcclusion } from '#desenho/ambiente/luz-gravada';
import { batchRepeated } from '#desenho/cena/instancias/pecas-em-lote';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { castShadows, freeze } from '#desenho/cena/objeto-parado';

const placement = new Matrix4();
const isUngrouped = (model: ModelName): boolean =>
  (UNGROUPED_MODELS as readonly ModelName[]).includes(model);

const isTall = (model: ModelName): boolean => /building|tree|palm/.test(model);

/**
 * No nível Leve o bloco se parte em quem faz sombra (prédio e árvore) e o resto, e nada dele
 * aparece no reflexo da água, que fica com o céu e os prédios ao longe (F42, D6).
 */
function splitByDetail(
  block: readonly LayoutItem[],
  all: boolean,
): { items: readonly LayoutItem[]; casts: boolean }[] {
  if (all) return [{ items: block, casts: true }];
  return [
    { items: block.filter((item) => isTall(item.model)), casts: true },
    { items: block.filter((item) => !isTall(item.model)), casts: false },
  ];
}

const isFlat = (model: ModelName): boolean => model.includes('drain');

function placeItem(item: LayoutItem, target: Matrix4): Matrix4 {
  const [x, y, z] = item.position;
  return target.makeRotationY(item.rotationY).setPosition(x, y, z);
}

function blockKey(item: LayoutItem): string {
  const [x, , z] = item.position;
  return `${Math.floor(x / LAYOUT_BLOCK_METERS)}|${Math.floor(z / LAYOUT_BLOCK_METERS)}`;
}

/** As peças do mapa, por bloco de 14 × 14 m. Os modelos com parte móvel ficam de fora. */
export function groupByBlock(
  items: readonly LayoutItem[],
  skip: ReadonlySet<LayoutItem> = new Set(),
): Map<string, LayoutItem[]> {
  const blocks = new Map<string, LayoutItem[]>();
  for (const item of items) {
    if (isUngrouped(item.model) || skip.has(item)) continue;
    const key = blockKey(item);
    const block = blocks.get(key);
    if (block) block.push(item);
    else blocks.set(key, [item]);
  }
  return blocks;
}

/** Os modelos saem do mesmo programa, mas o que não é comum a todos não pode ir junto. */
function mergeStatic(geometries: BufferGeometry[]): BufferGeometry {
  const [first] = geometries;
  if (!first) throw new Error('Bloco da praça sem geometria');
  const common = Object.keys(first.attributes).filter((name) =>
    geometries.every((geometry) => name in geometry.attributes),
  );
  for (const geometry of geometries) {
    for (const name of Object.keys(geometry.attributes)) {
      if (!common.includes(name)) geometry.deleteAttribute(name);
    }
  }
  const indexed = geometries.every((geometry) => geometry.index);
  const parts = indexed
    ? geometries
    : geometries.map((geometry) => (geometry.index ? geometry.toNonIndexed() : geometry));
  const merged = mergeGeometries(parts, false);
  if (!merged) throw new Error('Não foi possível juntar a geometria de um bloco da praça');
  return merged;
}

/**
 * Leva a posição da malha para o meio dela. O Three.js ordena pela posição: com todas em zero
 * não há como desenhar do mais perto para o mais longe, e a placa pinta o que vai ser coberto.
 */
function centerOnBlock(mesh: Mesh): void {
  mesh.geometry.computeBoundingBox();
  mesh.geometry.boundingBox?.getCenter(mesh.position);
  mesh.geometry.translate(-mesh.position.x, -mesh.position.y, -mesh.position.z);
}

/** Cada malha de cada peça do bloco, já no lugar, separada por material. */
function collectByMaterial(
  models: ModelStore,
  items: readonly LayoutItem[],
  positions: ReadonlyMap<LayoutItem, number>,
  region: RegionId,
): Map<Material, BufferGeometry[]> {
  const byMaterial = new Map<Material, BufferGeometry[]>();
  for (const item of items) {
    const model = models.getLightModel(item.model);
    model.updateMatrixWorld(true);
    const light = models.getItemLight(positions.get(item) ?? -1, region);
    let mesh = 0;
    model.traverse((child) => {
      if (!(child instanceof Mesh) || Array.isArray(child.material)) return;
      const geometry = child.geometry.clone();
      // A conta de malhas é a mesma de quem gravou: todas, na ordem em que são percorridas.
      setOcclusion(geometry, light[mesh++]);
      geometry.applyMatrix4(placeItem(item, placement).multiply(child.matrixWorld));
      const list = byMaterial.get(child.material);
      if (list) list.push(geometry);
      else byMaterial.set(child.material, [geometry]);
    });
  }
  return byMaterial;
}

/** Um bloco do mapa: uma malha por material, separada em quem faz sombra e quem não faz. */
function addBlock(
  scene: Object3D,
  models: ModelStore,
  block: readonly LayoutItem[],
  positions: ReadonlyMap<LayoutItem, number>,
  region: RegionId,
): void {
  for (const { items, casts } of splitByDetail(block, models.detailShadows)) {
    for (const [material, geometries] of collectByMaterial(models, items, positions, region)) {
      const mesh = new Mesh(mergeStatic(geometries), material);
      centerOnBlock(mesh);
      if (casts) castShadows(mesh);
      mesh.receiveShadow = true;
      if (!models.detailShadows) mesh.layers.set(DRAW.unreflectedLayer);
      freeze(mesh);
      scene.add(mesh);
    }
  }
}

/** Um cenário parado montado peça a peça vira uma malha por material (F42). */
export function addMerged(scene: Object3D, group: Object3D): void {
  group.updateMatrixWorld(true);
  const byMaterial = new Map<Material, BufferGeometry[]>();
  group.traverse((child) => {
    if (!(child instanceof Mesh) || Array.isArray(child.material)) return;
    const geometry = child.geometry.clone().applyMatrix4(child.matrixWorld);
    const list = byMaterial.get(child.material);
    if (list) list.push(geometry);
    else byMaterial.set(child.material, [geometry]);
  });
  for (const [material, geometries] of byMaterial) {
    const mesh = new Mesh(mergeStatic(geometries), material);
    centerOnBlock(mesh);
    castShadows(mesh);
    freeze(mesh);
    scene.add(mesh);
  }
}

/**
 * A praça inteira, montada pelo mapa. Nenhum modelo tem a praça toda.
 * O cenário usa os modelos leves em todos os níveis (quem chama carrega a versão leve deles).
 * A parte parada vira uma malha por bloco e por material: o mapa tem 116 modelos
 * diferentes, e uma instância por modelo passaria das 120 chamadas de desenho.
 * O bloco deixa a câmera descartar o que está atrás dela.
 */
export function addLayout(
  scene: Object3D,
  models: ModelStore,
  layout: Layout,
  skip: ReadonlySet<LayoutItem> = new Set(),
  region: RegionId = 'plaza',
): void {
  const positions = new Map(layout.items.map((item, index) => [item, index]));
  for (const block of groupByBlock(layout.items, skip).values()) {
    addBlock(scene, models, block, positions, region);
  }
  // Os que têm parte móvel, ou que outras partes do jogo procuram, ficam como objetos.
  const flat: Object3D[] = [];
  for (const [index, item] of layout.items.entries()) {
    if (!isUngrouped(item.model) || skip.has(item)) continue;
    const object = models.getLightModel(item.model).clone();
    object.name = item.model;
    const light = models.getItemLight(index, region);
    let mesh = 0;
    object.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      // Ralo é chapa no chão: sem luz gravada própria, para os iguais dividirem a geometria.
      if (isFlat(item.model)) return;
      child.geometry = child.geometry.clone();
      setOcclusion(child.geometry, light[mesh++]);
    });
    object.position.set(...item.position);
    object.rotation.y = item.rotationY;
    // Ralo é chapa no chão: a sombra dele não aparece e custa uma chamada (F42).
    if (!isFlat(item.model)) castShadows(object);
    freeze(object);
    scene.add(object);
    if (isFlat(item.model)) flat.push(object);
  }
  // Parados: copia o lugar uma vez.
  for (const batch of batchRepeated(scene, flat)) batch.update();
}
