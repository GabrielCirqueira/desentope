import { Frustum, Matrix4, type PerspectiveCamera, type Scene, Sphere } from 'three';
import { AIM } from '#configuracao/jogador/pontos-de-uso';
import { TARGET_RADIUS_METERS } from '#configuracao/lixo/espalhamento';
import { DRAW } from '#configuracao/qualidade/distancia-de-desenho';
import type { QualityPreset } from '#configuracao/qualidade/niveis';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import {
  FAR,
  HIDDEN,
  isLeafPile,
  NEAR,
  pick,
  place,
  remaining,
  type Tracking,
  track,
  wantsNear,
} from '#desenho/lixo/alvos/lugar-do-alvo';
import { createPools, type Pools } from '#desenho/lixo/alvos/reservas-dos-alvos';
import { createPileFeel, type PileShape } from '#desenho/lixo/montes/sensacao-do-monte';
import { bigShape } from '#desenho/objetos-grandes/objeto-grande';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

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
const sphere = new Sphere();
const shapeNow: PileShape = { fraction: 1, lean: 0, dirX: 0, dirZ: 1, shakeX: 0, shakeZ: 0 };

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
  if (target.wash !== state.lastWash[index]) return true;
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
    const moving = bigShape(
      state.data,
      target,
      camera.position.x,
      camera.position.z,
      state.time,
      shapeNow,
    );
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
  data: RegionData,
): TargetsView {
  const pools = createPools(scene, models, preset, owners);
  let state: Tracking | null = null;
  let litPair: Pools | null = null;
  const feel = createPileFeel();

  /** Partida nova ou carregada: tudo volta a ser decidido do zero. */
  function bind(targets: readonly Target[]): Tracking {
    for (const pair of pools.values()) {
      pair.far.clear();
      pair.near?.clear();
    }
    feel.clear();
    state?.fade.clear();
    return track(data, targets);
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
