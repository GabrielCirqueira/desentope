import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { AREAS } from '../config/areas';
import { FEEL } from '../config/feel';
import { LAYERS } from '../config/layers';
import { getMaterial } from '../config/materials';
import { RARE_VIEW } from '../config/rares';
import { getAimPoint } from '../sim/aim-target';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import { getStatsOf } from '../sim/stats';
import { createCameraShake } from './camera-shake';
import { createContinuousEffects } from './effects/continuous';
import { createFlyingPieces } from './flying-pieces';
import type { ModelStore } from './model-loader';
import { createParticles } from './particles';
import { createRakeHeap } from './rake-heap';
import type { ToolView } from './tool-view';

const point = new Vector3();
/** O estouro sai da altura do meio do monte. */
const BURST_HEIGHT_METERS = 0.5;
const backpack = new Vector3();

/** Os estouros de alvo: acabou, ou uma leva do monte caiu. */
function createBursts(
  particles: ReturnType<typeof createParticles>,
  sparks: ReturnType<typeof createParticles>,
  shake: ReturnType<typeof createCameraShake>,
) {
  /** O monte que acaba estoura (partículas do material e um tranco); a sujeira solta um brilho. */
  function clearedAt(state: GameState, index: number): void {
    const target = state.targets[index];
    if (target?.kind === 'pile') {
      const { particle, glows } = getMaterial(AREAS[target.area]?.id);
      point.set(target.x, target.y + BURST_HEIGHT_METERS, target.z);
      (glows ? sparks : particles).emit(point, FEEL.pile.burstParticles, particle);
      shake.kick();
    } else if (target?.kind === 'drain') {
      point.set(target.x, target.y + FEEL.drain.burstHeightMeters, target.z);
      particles.emit(point, FEEL.drain.burstParticles, FEEL.wash.foam);
      shake.kick();
    } else if (target?.kind === 'dirt') {
      point.set(target.x, target.y + FEEL.wash.shineHeightMeters, target.z);
      sparks.emit(point, FEEL.wash.shineParticles, FEEL.wash.shine);
    }
  }

  /** Uma leva do monte caindo; no desabamento, o dobro. */
  function fellAt(state: GameState, index: number, collapsed: boolean): void {
    const target = state.targets[index];
    if (!target) return;
    const { particle, glows } = getMaterial(AREAS[target.area]?.id);
    point.set(target.x, target.y + BURST_HEIGHT_METERS, target.z);
    const amount = collapsed ? FEEL.pile.burstParticles : FEEL.pile.fallParticles;
    (glows ? sparks : particles).emit(point, amount, particle);
    shake.kick();
  }

  return { clearedAt, fellAt };
}

/** Tudo que responde a uma puxada na tela. Começa no mesmo quadro do evento. */
/** O pé de cabra dá um tranco a cada tábua que solta. */
const PRY_KICKS_PER_SECOND = 2;

export function createPullEffects(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
  tool: ToolView,
  layerCount: number,
) {
  const particles = createParticles(scene);
  const sparks = createParticles(scene, true);
  const flying = createFlyingPieces(scene, models, layerCount);
  const rakeHeap = createRakeHeap(scene, camera, models);
  const shake = createCameraShake();
  const continuous = createContinuousEffects(scene, camera, tool, particles);
  const { clearedAt, fellAt } = createBursts(particles, sparks, shake);
  let aimed: GameState | null = null;

  /** Esfregando, sai espuma, não pedaços do material da área. */
  function foamAt(removed: boolean): void {
    particles.emit(point, FEEL.wash.foamParticles, FEEL.wash.foam);
    if (removed) shake.kick();
  }

  /** As peças que saíram voam até a mochila (ou ao bocal da sucção). */
  function flyToBackpack(layerIndex: number, count: number): void {
    camera.updateMatrixWorld();
    const suction = tool.getContinuous();
    const offset = suction?.kind === 'air' ? suction.mouth : FEEL.flying.backpackOffset;
    const [x = 0, y = 0, z = 0] = offset;
    camera.localToWorld(backpack.set(x, y, z));
    flying.launch(layerIndex, count, point, backpack);
  }

  function pulled(
    event: GameEvent & { type: 'pieceRemoved' | 'pieceHit' },
    state: GameState,
  ): void {
    tool.kick(getStatsOf(state).pullsPerSecond);
    // A última peça de uma camada já não está mais sob a mira: usa o ponto anterior.
    getAimPoint(state, point);
    if (state.targets[state.aimTarget]?.kind === 'dirt') {
      foamAt(event.type === 'pieceRemoved');
      return;
    }
    const { particle, glows, particleShare = 1 } = getMaterial(LAYERS[event.layerIndex]?.id);
    const pool = glows ? sparks : particles;
    if (event.type === 'pieceHit') {
      pool.emit(point, Math.ceil(FEEL.particles.perHit * particleShare), particle);
      return;
    }
    pool.emit(point, Math.ceil(FEEL.particles.perPull * particleShare), particle);
    // Grande, sujeira e ralo pagam na hora: nada voa até a mochila.
    if (event.toBackpack !== false) flyToBackpack(event.layerIndex, event.count);
    shake.kick();
  }

  return {
    react(event: GameEvent, state: GameState): void {
      rakeHeap.react(event);
      if (event.type === 'shopPlank') tool.kick(PRY_KICKS_PER_SECOND);
      else if (event.type === 'pileFell') fellAt(state, event.target, event.collapsed);
      else if (event.type === 'targetCleared') {
        clearedAt(state, event.target);
      } else if (event.type === 'pieceRemoved' || event.type === 'pieceHit') {
        pulled(event, state);
      }
    },
    /** O objeto grande pousa no caminhão: partículas do material dele. */
    land(at: Vector3, area: number): void {
      const { particle, glows } = getMaterial(AREAS[area]?.id);
      (glows ? sparks : particles).emit(at, FEEL.big.landParticles, particle);
    },
    /** Faíscas douradas, quando um raro é pego. */
    burst(at: Vector3): void {
      sparks.emit(at, RARE_VIEW.sparks, RARE_VIEW.spark);
    },
    /** A cada quadro, para o jato e a sucção seguirem a mira. */
    follow(state: GameState): void {
      aimed = state;
    },
    update(dtSeconds: number): void {
      const target = aimed && !aimed.finished && getAimPoint(aimed, point) ? point : null;
      const color = getMaterial(LAYERS[aimed?.layerIndex ?? 0]?.id).particle.color;
      continuous.update(dtSeconds, target, color);
      particles.update(dtSeconds);
      sparks.update(dtSeconds);
      flying.update(dtSeconds);
      if (aimed) rakeHeap.update(aimed, dtSeconds);
    },
    shake: (dtSeconds: number) => shake.apply(camera, dtSeconds),
    setShakeScale: shake.setScale,
  };
}
