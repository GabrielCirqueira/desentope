import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { FEEL } from '../config/feel';
import { LAYERS } from '../config/layers';
import { aimAtPile } from '../sim/aim';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import { createCameraShake } from './camera-shake';
import { createFlyingPieces } from './flying-pieces';
import type { ModelStore } from './model-loader';
import { createParticles } from './particles';
import type { ToolView } from './tool-view';

const point = new Vector3();
const backpack = new Vector3();

function layerColor(layerIndex: number): number {
  const id = LAYERS[layerIndex]?.id;
  if (id === 'leaves' || id === 'bags') return FEEL.layerColors[id];
  return FEEL.layerColors.other;
}

/** Tudo que responde a uma puxada na tela. Começa no mesmo quadro do evento. */
export function createPullEffects(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
  tool: ToolView,
  layerCount: number,
) {
  const particles = createParticles(scene);
  const flying = createFlyingPieces(scene, models, layerCount);
  const shake = createCameraShake();

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'pieceRemoved' && event.type !== 'pieceHit') return;
      tool.kick();
      // A última peça de uma camada já não está mais sob a mira: usa o ponto anterior.
      aimAtPile(state, point);
      const color = layerColor(event.layerIndex);
      if (event.type === 'pieceHit') {
        particles.emit(point, FEEL.particles.perHit, color);
        return;
      }
      particles.emit(point, FEEL.particles.perPull, color);
      camera.updateMatrixWorld();
      const [x = 0, y = 0, z = 0] = FEEL.flying.backpackOffset;
      camera.localToWorld(backpack.set(x, y, z));
      flying.launch(event.layerIndex, event.count, point, backpack);
      shake.kick();
    },
    update(dtSeconds: number): void {
      particles.update(dtSeconds);
      flying.update(dtSeconds);
    },
    shake: (dtSeconds: number) => shake.apply(camera, dtSeconds),
    setShakeScale: shake.setScale,
  };
}
