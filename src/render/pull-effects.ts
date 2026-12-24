import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { AREAS } from '../config/areas';
import { FEEL } from '../config/feel';
import { LAYERS } from '../config/layers';
import { getMaterial } from '../config/materials';
import { RARE_VIEW } from '../config/rares';
import { getAimPoint } from '../sim/aim-target';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import { getStats } from '../sim/stats';
import { createCameraShake } from './camera-shake';
import { createContinuousEffects } from './effects/continuous';
import { createFlyingPieces } from './flying-pieces';
import type { ModelStore } from './model-loader';
import { createParticles } from './particles';
import type { ToolView } from './tool-view';

const point = new Vector3();
/** O estouro sai da altura do meio do monte. */
const BURST_HEIGHT_METERS = 0.5;
const backpack = new Vector3();

/** Tudo que responde a uma puxada na tela. Começa no mesmo quadro do evento. */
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
  const shake = createCameraShake();
  const continuous = createContinuousEffects(scene, camera, tool, particles);
  let aimed: GameState | null = null;

  /** A última peça de um monte estoura: um jato de partículas do material e um tranco. */
  function burstAt(state: GameState, index: number): void {
    const target = state.targets[index];
    if (target?.kind !== 'pile') return;
    const { particle, glows } = getMaterial(AREAS[target.area]?.id);
    point.set(target.x, target.y + BURST_HEIGHT_METERS, target.z);
    (glows ? sparks : particles).emit(point, FEEL.pile.burstParticles, particle);
    shake.kick();
  }

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type === 'targetCleared') {
        burstAt(state, event.target);
        return;
      }
      if (event.type !== 'pieceRemoved' && event.type !== 'pieceHit') return;
      tool.kick(getStats(state.levels).pullsPerSecond);
      // A última peça de uma camada já não está mais sob a mira: usa o ponto anterior.
      getAimPoint(state, point);
      const { particle, glows, particleShare = 1 } = getMaterial(LAYERS[event.layerIndex]?.id);
      const pool = glows ? sparks : particles;
      if (event.type === 'pieceHit') {
        pool.emit(point, Math.ceil(FEEL.particles.perHit * particleShare), particle);
        return;
      }
      pool.emit(point, Math.ceil(FEEL.particles.perPull * particleShare), particle);
      // Grande, sujeira e ralo pagam na hora: nada voa até a mochila.
      if (event.toBackpack === false) {
        shake.kick();
        return;
      }
      camera.updateMatrixWorld();
      // Com a sucção ligada, as peças vão para o bocal, não para a mochila.
      const suction = tool.getContinuous();
      const offset = suction?.kind === 'air' ? suction.mouth : FEEL.flying.backpackOffset;
      const [x = 0, y = 0, z = 0] = offset;
      camera.localToWorld(backpack.set(x, y, z));
      flying.launch(event.layerIndex, event.count, point, backpack);
      shake.kick();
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
    },
    shake: (dtSeconds: number) => shake.apply(camera, dtSeconds),
    setShakeScale: shake.setScale,
  };
}
