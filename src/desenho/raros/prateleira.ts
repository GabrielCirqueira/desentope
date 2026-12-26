import {
  Box3,
  BufferGeometry,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  type Object3D,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FINALE_VIEW } from '#configuracao/final/cena-final';
import { SHELF } from '#configuracao/jogador/pontos-de-uso';
import { RARES, type RareId } from '#configuracao/raros/raros';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { GameState } from '#regras/partida/estado';

interface Niche {
  id: RareId;
  meshes: Mesh[];
  /** Os materiais originais, para quando o raro for achado. */
  originals: Mesh['material'][];
}

/** O raro no tamanho do nicho, apoiado na base dele. */
function createNiche(
  models: ModelStore,
  id: RareId,
  at: Vector3,
): { object: Object3D; niche: Niche } {
  const object = models.getLightModel(id).clone();
  const box = new Box3().setFromObject(object);
  const size = box.getSize(new Vector3());
  const scale = Math.min(SHELF.nicheWidthMeters / size.x, SHELF.nicheHeightMeters / size.y);
  const center = box.getCenter(new Vector3());
  object.scale.setScalar(scale);
  object.position.set(at.x - center.x * scale, at.y - box.min.y * scale, at.z - center.z * scale);
  const meshes: Mesh[] = [];
  object.traverse((part) => {
    if (part instanceof Mesh) meshes.push(part);
  });
  return { object, niche: { id, meshes, originals: meshes.map((mesh) => mesh.material) } };
}

function createTrophy(shelf: Object3D, models: ModelStore): Object3D {
  const trophy = models.getModel('trophy').clone();
  const inside = new Box3().setFromObject(shelf);
  const world = shelf.getWorldPosition(new Vector3());
  trophy.position.set(0, inside.max.y - world.y, 0);
  trophy.scale.setScalar(FINALE_VIEW.trophy.scale / 2);
  trophy.visible = false;
  shelf.add(trophy);
  return trophy;
}

/** As silhuetas dos que faltam, juntas numa chamada só (F42): têm todas a mesma cor. */
function mergeSilhouettes(shelf: Object3D, meshes: readonly Mesh[]): BufferGeometry | null {
  shelf.updateMatrixWorld(true);
  const local = new Matrix4().copy(shelf.matrixWorld).invert();
  const parts = meshes.map((mesh) => {
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const name of Object.keys(geometry.attributes)) {
      if (name !== 'position' && name !== 'normal') geometry.deleteAttribute(name);
    }
    return geometry.applyMatrix4(new Matrix4().multiplyMatrices(local, mesh.matrixWorld));
  });
  const merged = parts.length > 0 ? mergeGeometries(parts, false) : null;
  for (const part of parts) part.dispose();
  return merged;
}

/** Os 24 nichos: o raro achado, ou a silhueta dele. A ordem é a de config/rares. */
export function createShelfView(shelf: Object3D, models: ModelStore) {
  const slots = models.getSlots('shelf');
  const silhouette = new MeshLambertMaterial({ color: SHELF.silhouetteColor });
  const objects: Object3D[] = [];
  const niches = RARES.map(({ id }, index) => {
    const slot = slots.get(`slot-${String(index + 1).padStart(2, '0')}`);
    if (!slot) throw new Error(`A prateleira não tem o nicho do raro ${id}`);
    const { object, niche } = createNiche(models, id, slot.position);
    shelf.add(object);
    objects.push(object);
    return niche;
  });
  // Cidade 100%: o troféu em cima da prateleira (tópico 196).
  const trophy = createTrophy(shelf, models);
  let shown = -1;
  const missing = new Mesh(new BufferGeometry(), silhouette);
  shelf.add(missing);
  // A prateleira não se mexe: a posição no mundo é lida uma vez.
  const center = new Vector3();
  shelf.getWorldPosition(center);
  const reach = models.detailShadows ? SHELF.drawDistanceMeters : SHELF.lightDrawDistanceMeters;
  const nearSquared = reach ** 2;
  let near = true;

  return {
    update({ raresFound, player, cityPerfect }: GameState): void {
      trophy.visible = cityPerfect;
      const dx = player.x - center.x;
      const dz = player.z - center.z;
      const isNear = dx * dx + dz * dz <= nearSquared;
      if (isNear !== near) {
        near = isNear;
        for (const object of objects) object.visible = isNear;
        missing.visible = isNear;
      }
      if (raresFound.length === shown) return;
      shown = raresFound.length;
      const gone: Mesh[] = [];
      for (const { id, meshes, originals } of niches) {
        const found = raresFound.includes(id);
        meshes.forEach((mesh, index) => {
          if (found) mesh.material = originals[index] ?? silhouette;
          mesh.layers.set(0);
          if (!found) {
            gone.push(mesh);
            mesh.layers.disableAll();
          }
        });
      }
      missing.geometry.dispose();
      const merged = mergeSilhouettes(shelf, gone);
      missing.geometry = merged ?? new BufferGeometry();
      missing.visible = near && merged !== null;
    },
  };
}
