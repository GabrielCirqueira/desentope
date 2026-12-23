import { Euler, InstancedMesh, Matrix4, Mesh, Quaternion, type Scene, Vector3 } from 'three';
import { LAYERS, type Layer, type LayerId } from '../config/layers';
import { getCrackStage, getMaterial } from '../config/materials';
import { LOOSE, LOOSE_BY_LAYER, LOOSE_DEFAULT, PILE } from '../config/pile';
import { aimAtPile, type Point } from '../sim/aim';
import { getPileBaseHeight, getPileHeightScale } from '../sim/pile';
import type { GameState } from '../sim/state';
import { createSlot, type LooseSlot, nearestSlot, spawnSlot } from './loose-slots';
import type { ModelStore } from './model-loader';

/** Um conjunto de instâncias por modelo de lixo da camada. */
interface LayerPieces {
  meshes: InstancedMesh[];
  slots: LooseSlot[];
  scale: number;
}

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const euler = new Euler();
const size = new Vector3();
const aim: Point = { x: 0, y: 0, z: 0 };

function createLayerPieces(
  scene: Scene,
  models: ModelStore,
  layer: Layer,
  maxPieces: number,
): LayerPieces {
  const { count: layerCount, scale } = LOOSE_BY_LAYER[layer.id as LayerId] ?? LOOSE_DEFAULT;
  const count = Math.min(layerCount, maxPieces);
  const meshes: InstancedMesh[] = [];
  const perModel = Math.ceil(count / layer.trashModels.length);
  for (const name of layer.trashModels) {
    models.getModel(name).traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const mesh = new InstancedMesh(child.geometry, child.material, perModel);
      // As peças mudam de lugar; o volume calculado uma vez ficaria errado.
      mesh.frustumCulled = false;
      mesh.visible = false;
      meshes.push(mesh);
      scene.add(mesh);
    });
  }
  return { meshes, scale, slots: Array.from({ length: count }, createSlot) };
}

/** Espalha de novo ao trocar de camada. Na primeira já estão lá; nas seguintes, surgem. */
function resetSlots(pieces: LayerPieces, state: GameState): void {
  const wanted = Math.min(pieces.slots.length, state.piecesLeft);
  for (const [index, slot] of pieces.slots.entries()) {
    slot.alive = false;
    if (index < wanted) spawnSlot(slot, state.layerIndex === 0 ? 1 : 0);
  }
}

/** Mata as peças tiradas, a começar pela mirada, e repõe enquanto houver peça de verdade. */
function syncSlots(pieces: LayerPieces, state: GameState, removed: number): void {
  const wanted = Math.min(pieces.slots.length, state.piecesLeft);
  for (let i = Math.min(removed, pieces.slots.length); i > 0; i--) {
    const target = pieces.slots[nearestSlot(pieces.slots, aim.x, aim.z)];
    if (target) target.alive = false;
  }
  let alive = 0;
  for (const slot of pieces.slots) if (slot.alive) alive += 1;
  for (const slot of pieces.slots) {
    if (alive >= wanted) break;
    if (slot.alive) continue;
    spawnSlot(slot, 0);
    alive += 1;
  }
}

/** A peça mirada: quanto treme e em que estágio de rachadura está. */
interface Target {
  index: number;
  shake: number;
  crack: number;
}

function writeMatrices(pieces: LayerPieces, state: GameState, target: Target): void {
  const base = getPileBaseHeight(state);
  const height = getPileHeightScale(state);
  for (const [index, slot] of pieces.slots.entries()) {
    const edge = (Math.hypot(slot.x, slot.z) / PILE.radiusMeters) ** 4;
    const surface = PILE.surfaceMeters - PILE.surfaceEdgeDropMeters * edge;
    const aimed = index === target.index;
    const crack = aimed ? target.crack : 0;
    const y = base + surface * height + slot.lift - crack * LOOSE.crackSinkMeters;
    position.set(slot.x + (aimed ? target.shake : 0), y, slot.z);
    euler.set(slot.rx + crack * LOOSE.crackTiltRadians, slot.ry, slot.rz);
    rotation.setFromEuler(euler);
    size.setScalar(slot.alive ? slot.grow * pieces.scale : 0);
    matrix.compose(position, rotation, size);
    const mesh = pieces.meshes[index % pieces.meshes.length];
    mesh?.setMatrixAt(Math.floor(index / pieces.meshes.length), matrix);
  }
  for (const mesh of pieces.meshes) mesh.instanceMatrix.needsUpdate = true;
}

export function createLoosePieces(
  scene: Scene,
  models: ModelStore,
  layerCount: number,
  maxPieces: number,
) {
  const layers = LAYERS.slice(0, layerCount).map((layer) =>
    createLayerPieces(scene, models, layer, maxPieces),
  );
  let shownLayer = -1;
  let piecesLeft = 0;
  let time = 0;

  const showLayer = (state: GameState): void => {
    shownLayer = state.layerIndex;
    piecesLeft = state.piecesLeft;
    for (const [index, layer] of layers.entries()) {
      for (const mesh of layer.meshes)
        mesh.visible = index === shownLayer && state.finale.stage === 'none';
    }
    const current = layers[shownLayer];
    if (current) resetSlots(current, state);
  };

  return {
    update(state: GameState, frameSeconds: number): void {
      if (shownLayer !== state.layerIndex) showLayer(state);
      const current = layers[shownLayer];
      if (!current) return;
      time += frameSeconds;
      const aiming = aimAtPile(state, aim);
      if (state.piecesLeft !== piecesLeft) {
        syncSlots(current, state, piecesLeft - state.piecesLeft);
        piecesLeft = state.piecesLeft;
      }
      for (const slot of current.slots) {
        slot.grow = Math.min(1, slot.grow + frameSeconds / LOOSE.growSeconds);
      }
      const layer = LAYERS[state.layerIndex];
      // A peça mirada treme mais quanto mais perto de soltar.
      const strain = state.damage / (layer?.resistance ?? 1);
      const wave = Math.sin(time * LOOSE.trembleRadiansPerSecond);
      writeMatrices(current, state, {
        index: aiming ? nearestSlot(current.slots, aim.x, aim.z) : -1,
        shake: wave * strain * LOOSE.trembleMeters,
        crack: getCrackStage(getMaterial(layer?.id), strain),
      });
    },
  };
}
