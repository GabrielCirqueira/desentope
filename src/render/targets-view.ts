import {
  Frustum,
  type Material,
  Matrix4,
  Mesh,
  type Object3D,
  type PerspectiveCamera,
  Quaternion,
  type Scene,
  Sphere,
  Vector3,
} from 'three';
import { AREAS } from '../config/areas';
import { DRAW } from '../config/draw-distance';
import { FEEL } from '../config/feel';
import { AIM } from '../config/interactions';
import type { ModelName } from '../config/models';
import {
  BIG_MODELS,
  DIRT_MODELS,
  DRAIN_MODEL,
  LOOSE_MODELS,
  PILE_MODELS,
  TARGET_RADIUS_METERS,
} from '../config/placement';
import type { QualityPreset } from '../config/quality';
import { PILE, type TargetKind } from '../config/targets';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import type { Target } from '../sim/targets';
import { isCollapsed } from '../sim/targets';
import { bigShape } from './big-object-view';
import { createDirtFade, type DirtFade, dirtScale } from './dirt-view';
import { createInstancePool, type InstancePool } from './instance-pool';
import type { ModelStore } from './model-loader';
import { createPileFeel, type PileShape } from './pile-feel';

/** Os tipos que têm versão normal e leve. Sujeira e ralo ficam sempre na versão do nível. */
const LOD_KINDS: readonly TargetKind[] = ['loose', 'pile', 'big'];
const HIDDEN = 0;
const FAR = 1;
const NEAR = 2;

interface Pools {
  far: InstancePool;
  /** Só onde há versão normal e o nível pede. */
  near: InstancePool | null;
}

export interface TargetsView {
  /** `waterMeters`: a altura da água sobre o piso, para as boias e o corte do fundo. */
  update(
    targets: readonly Target[],
    camera: PerspectiveCamera,
    waterMeters: number,
    aimedIndex: number,
    frameSeconds: number,
  ): void;
  /** Uma puxada num monte: ele balança e murcha. */
  react(event: GameEvent, state: GameState): void;
  dispose(): void;
}

const frustum = new Frustum();
const viewMatrix = new Matrix4();
const matrix = new Matrix4();
const position = new Vector3();
const scale = new Vector3();
const rotation = new Quaternion();
const standUp = new Quaternion();
const sphere = new Sphere();
const lean = new Quaternion();
const leanAxis = new Vector3();
const shake = new Vector3();
const shapeNow: PileShape = { fraction: 1, lean: 0, dirX: 0, dirZ: 1, shakeX: 0, shakeZ: 0 };
const UP = new Vector3(0, 1, 0);
const RIGHT = new Vector3(1, 0, 0);

/** Quantos alvos de cada tipo há na partida: o teto de qualquer modelo daquele tipo. */
const KIND_TOTALS: Record<TargetKind, number> = {
  loose: AREAS.reduce((sum, area) => sum + area.looseCount, 0),
  pile: AREAS.reduce((sum, area) => sum + area.piles, 0),
  big: AREAS.reduce((sum, area) => sum + area.bigCount, 0),
  dirt: AREAS.reduce((sum, area) => sum + area.dirtCount, 0),
  drain: AREAS.length,
};

/** Cada modelo que algum alvo pode usar, com o tipo dele. */
function modelsByKind(): Array<[TargetKind, ModelName]> {
  const lists: Array<[TargetKind, readonly (readonly ModelName[])[]]> = [
    ['loose', LOOSE_MODELS],
    ['pile', PILE_MODELS],
    ['big', BIG_MODELS],
    ['dirt', DIRT_MODELS],
  ];
  const found: Array<[TargetKind, ModelName]> = [];
  for (const [kind, perArea] of lists) {
    for (const name of new Set(perArea.flat())) found.push([kind, name]);
  }
  // O monte misto entra a mais, uma vez por área, mesmo onde não é o do material.
  found.push(['pile', 'mixed'], ['drain', DRAIN_MODEL]);
  return found;
}

/** Sujeira cola no piso: o material próprio a puxa para a frente, sem pisca. */
function dirtMaterial(source: Object3D): Material | undefined {
  let material: Material | undefined;
  source.traverse((child) => {
    if (material || !(child instanceof Mesh)) return;
    const first = Array.isArray(child.material) ? child.material[0] : child.material;
    material = first?.clone();
  });
  if (material) {
    material.polygonOffset = true;
    material.polygonOffsetFactor = DRAW.dirtPolygonOffsetFactor;
    material.polygonOffsetUnits = DRAW.dirtPolygonOffsetUnits;
  }
  return material;
}

function createPools(
  scene: Scene,
  models: ModelStore,
  preset: QualityPreset,
  owners: number,
): Map<string, Pools> {
  const pools = new Map<string, Pools>();
  for (const [kind, name] of modelsByKind()) {
    const capacity = KIND_TOTALS[kind];
    const lod = LOD_KINDS.includes(kind);
    const source = lod ? models.getLightModel(name) : models.getModel(name);
    const castShadow = preset.shadows && (kind === 'pile' || kind === 'big');
    const material = kind === 'dirt' ? dirtMaterial(source) : undefined;
    const layer = kind === 'loose' || kind === 'dirt' ? DRAW.unreflectedLayer : 0;
    const look = { castShadow, layer };
    const far = createInstancePool(scene, source, capacity, owners, { ...look, material });
    const near =
      lod && preset.normalDrawMeters > 0
        ? createInstancePool(scene, models.getModel(name), capacity, owners, look)
        : null;
    pools.set(`${kind}:${name}`, { far, near });
  }
  return pools;
}

/** O que se sabe de cada alvo desde o último quadro. */
interface Tracking {
  targets: readonly Target[];
  /** Peças que o alvo tinha ao começar, para o monte murchar. */
  total: Int32Array;
  mode: Uint8Array;
  wantNear: Uint8Array;
  lastPieces: Int32Array;
  lastWater: Float32Array;
  /** Onde o solto foi escrito, para ele ser reescrito quando a varredura o move. */
  lastX: Float32Array;
  lastZ: Float32Array;
  /** Para onde cada monte foi puxado, para tombar para esse lado. */
  towardX: Float32Array;
  towardZ: Float32Array;
  /** Segundos desde o começo, para o tremor dos objetos grandes. */
  time: number;
  /** Manchas que acabaram de sair e estão sumindo. */
  fade: DirtFade;
  cursor: number;
}

function track(targets: readonly Target[]): Tracking {
  return {
    targets,
    total: Int32Array.from(targets, (t) => t.piecesLeft),
    mode: new Uint8Array(targets.length),
    wantNear: new Uint8Array(targets.length),
    lastPieces: new Int32Array(targets.length).fill(-1),
    lastWater: new Float32Array(targets.length).fill(Number.NaN),
    towardX: new Float32Array(targets.length),
    towardZ: new Float32Array(targets.length),
    time: 0,
    fade: createDirtFade(),
    lastX: Float32Array.from(targets, (t) => t.x),
    lastZ: Float32Array.from(targets, (t) => t.z),
    cursor: 0,
  };
}

const pick = (pair: Pools, mode: number): InstancePool | null =>
  mode === NEAR ? pair.near : mode === FAR ? pair.far : null;

/** Dentro da distância o modelo normal; a folga evita piscar na borda. */
function wantsNear(preset: QualityPreset, was: boolean, distance: number): boolean {
  const normal = preset.normalDrawMeters;
  if (normal <= 0) return false;
  return distance < (was ? normal + DRAW.hysteresisMeters : normal);
}

/** O que falta do alvo, de 0 a 1, em relação ao que ele tinha ao começar. */
function remaining(track: Tracking, index: number, target: Target): number {
  const initial = track.total[index] ?? 1;
  return initial > 0 ? target.piecesLeft / initial : 0;
}

const isLeafPile = (target: Target): boolean =>
  target.kind === 'pile' && (target.model?.startsWith('leaves') ?? false);

/** O solto boia na linha da água; o monte de folhas também, um pouco afundado. */
function heightOn(target: Target, water: number): number {
  if (target.floats) return Math.max(target.y, water);
  return isLeafPile(target) ? Math.max(target.y, water - FEEL.pile.leafSinkMeters) : target.y;
}

/** A cada leva perdida o monte tomba mais um pouco para quem puxa, e fica assim. */
function tiltByQuarter(track: Tracking, index: number, fraction: number): void {
  const x = track.towardX[index] ?? 0;
  const z = track.towardZ[index] ?? 0;
  const fallen = Math.floor((1 - fraction) * PILE.falls + 0.001);
  if (fallen <= 0 || (x === 0 && z === 0)) return;
  lean.setFromAxisAngle(leanAxis.set(z, 0, -x), -fallen * FEEL.pile.quarterTiltRadians);
  rotation.premultiply(lean);
}

function place(
  track: Tracking,
  index: number,
  pool: InstancePool,
  water: number,
  shape: PileShape | null,
): void {
  const target = track.targets[index];
  if (!target) return;
  // Um monte em movimento usa o tamanho suavizado; parado, o que falta de verdade.
  const f = shape ? shape.fraction : remaining(track, index, target);
  const pile = target.kind === 'pile';
  // A sujeira encolhe das bordas para o centro; a que acabou de sair some em 0,3 s.
  const wash = target.kind === 'dirt' ? (track.fade.scale(index) ?? dirtScale(target)) : 1;
  const width = pile ? DRAW.pileMinWidthScale + (1 - DRAW.pileMinWidthScale) * f : wash;
  // Desabado: o que sobrou fica espalhado, baixo.
  const flat = isCollapsed(target) ? FEEL.pile.collapsedHeight : 1;
  const grown = DRAW.pileMinHeightScale + (1 - DRAW.pileMinHeightScale) * f;
  const height = pile ? grown * flat : wash;
  position.set(target.x, heightOn(target, water), target.z);
  if (shape) position.add(shake.set(shape.shakeX, 0, shape.shakeZ));
  rotation.setFromAxisAngle(UP, target.rotationY);
  // O balanço inclina o monte para o lado da puxada, em volta de um eixo na horizontal.
  if (shape && shape.lean !== 0) {
    lean.setFromAxisAngle(leanAxis.set(shape.dirZ, 0, -shape.dirX), shape.lean);
    rotation.premultiply(lean);
  }
  if (pile) tiltByQuarter(track, index, f);
  // A sujeira em pé é o decalque deitado, erguido de frente para onde ela aponta.
  if (target.upright) rotation.multiply(standUp);
  scale.set(width, height, width);
  pool.put(index, matrix.compose(position, rotation, scale));
}

/** Não aparece só se já foi limpo ou está fora da vista. Distância e água não escondem nada. */
function isHidden(target: Target, vanishing: boolean): boolean {
  if (target.piecesLeft === 0 && !vanishing) return true;
  const cy = target.y + DRAW.sphereCenterMeters;
  sphere.center.set(target.x, cy, target.z);
  sphere.radius = TARGET_RADIUS_METERS[target.kind] + DRAW.frustumMarginMeters;
  return !frustum.intersectsSphere(sphere);
}

function distanceTo(target: Target, camera: PerspectiveCamera): number {
  return Math.hypot(
    target.x - camera.position.x,
    target.y - camera.position.y,
    target.z - camera.position.z,
  );
}

/** A posição precisa ser escrita de novo: perdeu peças, a boia subiu ou ainda não foi escrita. */
function needsRefresh(
  state: Tracking,
  index: number,
  target: Target,
  water: number,
  moving: boolean,
): boolean {
  if (moving) return true;
  const written = state.lastWater[index] ?? Number.NaN;
  if (Number.isNaN(written) || target.piecesLeft !== state.lastPieces[index]) return true;
  if (target.x !== state.lastX[index] || target.z !== state.lastZ[index]) return true;
  return (target.floats || isLeafPile(target)) && Math.abs(water - written) > DRAW.waterStepMeters;
}

/** Monte puxado ou objeto grande cedendo: precisam ser escritos a cada quadro. */
function isMoving(
  state: Tracking,
  target: Target,
  feel: ReturnType<typeof createPileFeel>,
): boolean {
  if (target.kind === 'big' || target.kind === 'dirt') {
    return (target.damage > 0 && target.piecesLeft > 0) || state.fade.active(target.index);
  }
  return target.kind === 'pile' && feel.active(target.index);
}

function shapeOf(
  state: Tracking,
  target: Target,
  feel: ReturnType<typeof createPileFeel>,
  camera: PerspectiveCamera,
): PileShape | null {
  if (target.kind === 'big') {
    const moving = bigShape(target, camera.position.x, camera.position.z, state.time, shapeNow);
    return moving ? shapeNow : null;
  }
  return feel.shape(target.index, remaining(state, target.index, target), shapeNow)
    ? shapeNow
    : null;
}

type Frame = {
  camera: PerspectiveCamera;
  preset: QualityPreset;
  water: number;
  inSlice: boolean;
  feel: ReturnType<typeof createPileFeel>;
};

/** Decide em qual reserva o alvo fica (nenhuma, leve ou normal) e tira o que saiu da anterior. */
function chooseMode(state: Tracking, index: number, target: Target, pair: Pools, frame: Frame) {
  const { camera, preset, inSlice } = frame;
  // Só uma fatia por quadro decide entre o modelo normal e o leve.
  if (inSlice) {
    const near = wantsNear(preset, state.wantNear[index] === 1, distanceTo(target, camera));
    state.wantNear[index] = near ? 1 : 0;
  }
  const hidden = isHidden(target, state.fade.active(index));
  const next = hidden ? HIDDEN : state.wantNear[index] === 1 && pair.near ? NEAR : FAR;
  const was = state.mode[index] ?? HIDDEN;
  if (next !== was) {
    pick(pair, was)?.remove(index);
    state.mode[index] = next;
  }
  return { next, was };
}

function updateTarget(state: Tracking, index: number, pair: Pools, frame: Frame): void {
  const target = state.targets[index];
  if (!target) return;
  const { water, feel } = frame;
  const { next, was } = chooseMode(state, index, target, pair, frame);
  const pool = pick(pair, next);
  if (!pool) return;
  const moving = isMoving(state, target, feel);
  if (next === was && !needsRefresh(state, index, target, water, moving)) return;
  state.lastPieces[index] = target.piecesLeft;
  state.lastWater[index] = water;
  state.lastX[index] = target.x;
  state.lastZ[index] = target.z;
  const shape = moving ? shapeOf(state, target, feel, frame.camera) : null;
  place(state, index, pool, water, shape);
}

export function createTargetsView(
  scene: Scene,
  models: ModelStore,
  preset: QualityPreset,
  owners: number,
): TargetsView {
  const pools = createPools(scene, models, preset, owners);
  let state: Tracking | null = null;
  let litPair: Pools | null = null;
  const feel = createPileFeel();
  standUp.setFromAxisAngle(RIGHT, Math.PI / 2);

  /** Partida nova ou carregada: tudo volta a ser decidido do zero. */
  function bind(targets: readonly Target[]): Tracking {
    for (const pair of pools.values()) {
      pair.far.clear();
      pair.near?.clear();
    }
    feel.clear();
    state?.fade.clear();
    return track(targets);
  }

  /** Só o alvo mirado é clareado; o anterior volta ao normal. */
  function highlight(targets: readonly Target[], index: number): void {
    const target = targets[index];
    const pair = target ? (pools.get(`${target.kind}:${target.model ?? ''}`) ?? null) : null;
    if (litPair && litPair !== pair) {
      litPair.far.setLit(-1, 1);
      litPair.near?.setLit(-1, 1);
    }
    litPair = pair;
    pair?.far.setLit(index, AIM.highlightBrightness);
    pair?.near?.setLit(index, AIM.highlightBrightness);
  }

  return {
    update(targets, camera, water, aimedIndex, frameSeconds) {
      if (state?.targets !== targets) state = bind(targets);
      viewMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(viewMatrix);
      const end = state.cursor + DRAW.sliceTargets;
      for (const [index, target] of targets.entries()) {
        const pair = pools.get(`${target.kind}:${target.model ?? ''}`);
        if (!pair) continue;
        const inSlice = index >= state.cursor && index < end;
        updateTarget(state, index, pair, { camera, preset, water, inSlice, feel });
      }
      state.time += frameSeconds;
      state.fade.update(frameSeconds);
      feel.update(frameSeconds);
      state.cursor = end >= targets.length ? 0 : end;
      const aimed = targets[aimedIndex];
      const near =
        aimed &&
        Math.hypot(aimed.x - camera.position.x, aimed.z - camera.position.z) < AIM.outlineMeters;
      highlight(targets, near ? aimedIndex : -1);
    },
    react(event, game) {
      if (!state) return;
      if (event.type === 'targetCleared' && game.targets[event.target]?.kind === 'dirt') {
        state.fade.start(event.target);
        return;
      }
      if (event.type !== 'targetHit') return;
      const target = game.targets[event.target];
      if (target?.kind !== 'pile') return;
      const dx = target.x - game.player.x;
      const dz = target.z - game.player.z;
      const length = Math.hypot(dx, dz) || 1;
      const f = remaining(state, target.index, target);
      state.towardX[target.index] = dx / length;
      state.towardZ[target.index] = dz / length;
      feel.hit(target.index, dx / length, dz / length, f, target.piecesLeft);
    },
    dispose() {
      for (const pair of pools.values()) {
        pair.far.dispose();
        pair.near?.dispose();
      }
      pools.clear();
    },
  };
}
