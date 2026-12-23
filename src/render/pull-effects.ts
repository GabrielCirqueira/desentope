import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { FEEL } from '../config/feel';
import { LAYERS } from '../config/layers';
import { getMaterial } from '../config/materials';
import { aimAtPile } from '../sim/aim';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import { getStats } from '../sim/stats';
import { createCameraShake } from './camera-shake';
import { createFlyingPieces } from './flying-pieces';
import type { ModelStore } from './model-loader';
import { createParticles } from './particles';
import type { ToolView } from './tool-view';

const point = new Vector3();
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

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'pieceRemoved' && event.type !== 'pieceHit') return;
      tool.kick(getStats(state.levels).pullsPerSecond);
      // A última peça de uma camada já não está mais sob a mira: usa o ponto anterior.
      aimAtPile(state, point);
      const { particle, glows, particleShare = 1 } = getMaterial(LAYERS[event.layerIndex]?.id);
      const pool = glows ? sparks : particles;
      if (event.type === 'pieceHit') {
        pool.emit(point, Math.ceil(FEEL.particles.perHit * particleShare), particle);
        return;
      }
      pool.emit(point, Math.ceil(FEEL.particles.perPull * particleShare), particle);
      camera.updateMatrixWorld();
      const [x = 0, y = 0, z = 0] = FEEL.flying.backpackOffset;
      camera.localToWorld(backpack.set(x, y, z));
      flying.launch(event.layerIndex, event.count, point, backpack);
      shake.kick();
    },
    update(dtSeconds: number): void {
      particles.update(dtSeconds);
      sparks.update(dtSeconds);
      flying.update(dtSeconds);
    },
    shake: (dtSeconds: number) => shake.apply(camera, dtSeconds),
    setShakeScale: shake.setScale,
  };
}
