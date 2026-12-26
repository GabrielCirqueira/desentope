// O palco acha o alvo pelo nome e um lugar para olhar para ele sem nada na frente.
import { Mesh, type Object3D, Raycaster, Vector3 } from 'three';
import { CAMERA } from '#configuracao/jogador/camera';
import { RESIDENTS, type ResidentId } from '#configuracao/moradores/moradores';
import type { SceneView } from '#desenho/cena/cena';
import { canStandAt } from '#regras/jogador/jogador';
import { residentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

/** Um ponto do mundo; `front` é para onde ele olha, se tiver frente. */
export interface Spot {
  x: number;
  z: number;
  height: number;
  front?: number | undefined;
}

export type SpotId = number | string | Spot;

const LOOK = {
  /** Quantos lados se tenta em volta do alvo. */
  sides: 32,
  distances: [1, 0.85, 1.15, 0.7, 1.3],
  /** O que a linha de visão encontra a esta distância do alvo já é o próprio alvo. */
  selfMeters: 1.1,
  targetHeight: 0.7,
  personHeight: 1,
  shopHeight: 1.6,
  /** Folga até um monte ou objeto grande que não seja o alvo. */
  clearMeters: 1,
} as const;

const heights: Record<string, number> = {
  big: 0.7,
  pile: 0.5,
  dirt: 0.02,
  drain: 0.05,
  loose: 0.1,
};

/** `12` ou `alvo:12`, `conserto:3`, `loja:0`, `cida`, `caçamba`, o `id` do lugar no mapa ou um ponto. */
export function findSpot(state: GameState, id: SpotId): Spot {
  if (typeof id === 'object') return id;
  const data = dataOf(state);
  const [kind = '', rest] = String(id).split(':');
  const index = Number(rest ?? id);
  if (typeof id === 'number' || kind === 'alvo') {
    const target = state.targets[index];
    if (target) return { x: target.x, z: target.z, height: heights[target.kind] ?? 0.5 };
  }
  const shop = kind === 'loja' ? data.shops[index] : undefined;
  if (shop) return { x: shop.x, z: shop.z, height: LOOK.shopHeight, front: shop.rotationY };
  const repair =
    kind === 'conserto' ? data.repairs[index] : data.repairs.find((r) => r.slotId === id);
  if (repair)
    return { x: repair.x, z: repair.z, height: LOOK.targetHeight, front: repair.rotationY };
  if (RESIDENTS.some((rules) => rules.id === id)) {
    const pose = residentPose(state, id as ResidentId);
    if (pose) return { x: pose.x, z: pose.z, height: LOOK.personHeight, front: pose.facing };
  }
  const station = data.stations.find((item) => item.kind === id);
  if (station) return { x: station.x, z: station.z, height: LOOK.targetHeight };
  throw new Error(`Palco: não achei "${String(id)}" na região ${state.region}`);
}

/** Vale como parede: visível, opaco e com espessura. Marca no chão, brilho e fumaça não valem. */
function blocks(object: Object3D): boolean {
  if (!(object instanceof Mesh)) return false;
  for (let up: Object3D | null = object; up; up = up.parent) if (!up.visible) return false;
  const material = Array.isArray(object.material) ? object.material[0] : object.material;
  return material?.transparent !== true && material?.depthWrite !== false;
}

function createSight(view: SceneView) {
  const ray = new Raycaster();
  ray.layers.enableAll();
  const eye = new Vector3();
  const aim = new Vector3();
  const walls: Object3D[] = [];
  view.scene.updateMatrixWorld(true);
  view.scene.traverse((object) => {
    if (blocks(object)) walls.push(object);
  });
  /** Quantos metros faltam ver até o alvo; zero é visão livre. */
  return (fromX: number, fromY: number, fromZ: number, to: Vector3): number => {
    eye.set(fromX, fromY, fromZ);
    aim.copy(to).sub(eye);
    const reach = aim.length() - LOOK.selfMeters;
    if (reach <= 0) return 0;
    ray.set(eye, aim.normalize());
    ray.near = 0;
    ray.far = reach;
    const hit = ray.intersectObjects(walls, false)[0];
    return hit ? reach - hit.distance : 0;
  };
}

function crowded(state: GameState, spot: Spot, x: number, z: number): boolean {
  return state.targets.some(
    (target) =>
      target.piecesLeft > 0 &&
      (target.kind === 'pile' || target.kind === 'big') &&
      Math.hypot(target.x - spot.x, target.z - spot.z) > 0.1 &&
      Math.hypot(target.x - x, target.z - z) < LOOK.clearMeters,
  );
}

interface Place {
  x: number;
  y: number;
  z: number;
  hidden: number;
}

/** Os lugares em volta, do mais perto da frente para o mais longe dela: 0, +1, -1, +2, -2... */
function placesAround(spot: Spot, meters: number, start: number): { x: number; z: number }[] {
  return Array.from({ length: LOOK.sides }, (_, i) => {
    const turn = Math.ceil(i / 2) * (i % 2 === 0 ? 1 : -1);
    const angle = start + (turn / LOOK.sides) * Math.PI * 2;
    return { x: spot.x + Math.sin(angle) * meters, z: spot.z + Math.cos(angle) * meters };
  });
}

export interface LookResult {
  livre: boolean;
  x: number;
  z: number;
}

/** O melhor lugar a esta distância: o primeiro com a visão livre ou o menos tapado. */
function bestPlace(
  view: SceneView,
  state: GameState,
  spot: Spot,
  aim: Vector3,
  places: { x: number; z: number }[],
): Place | null {
  const data = dataOf(state);
  const sight = createSight(view);
  let best: Place | null = null;
  for (const { x, z } of places) {
    if (!canStandAt(data, x, z) || crowded(state, spot, x, z)) continue;
    const y = data.ground.heightAt(x, z) ?? 0;
    const hidden = sight(x, y + CAMERA.eyeHeightMeters, z, aim);
    if (!best || hidden < best.hidden) best = { x, z, y, hidden };
    if (hidden === 0) break;
  }
  return best;
}

/**
 * Põe a pessoa a essa distância, virada para o alvo. Tenta primeiro a frente dele e depois os
 * lados; `sideDegrees` muda o ponto de partida.
 */
export function lookAt(
  view: SceneView,
  state: GameState,
  id: SpotId,
  meters: number,
  sideDegrees = 0,
): LookResult {
  const spot = findSpot(state, id);
  const floor = dataOf(state).ground.heightAt(spot.x, spot.z) ?? 0;
  const aim = new Vector3(spot.x, floor + spot.height, spot.z);
  const start = (spot.front ?? 0) + (sideDegrees * Math.PI) / 180;
  // Sem lugar na distância pedida (rua, muro), vale um pouco mais perto ou mais longe.
  const places = LOOK.distances.flatMap((share) => placesAround(spot, meters * share, start));
  const best = bestPlace(view, state, spot, aim, places);
  if (!best) throw new Error(`Palco: nenhum lugar a ${meters} m de "${JSON.stringify(id)}"`);
  const { x, y, z, hidden } = best;
  const yaw = Math.atan2(x - spot.x, z - spot.z);
  const far = Math.hypot(x - spot.x, z - spot.z);
  const pitch = Math.atan2(aim.y - (y + CAMERA.eyeHeightMeters), far);
  Object.assign(state.player, { x, y, z, yaw, pitch });
  Object.assign(state.previousPlayer, state.player);
  return { livre: hidden === 0, x, z };
}
