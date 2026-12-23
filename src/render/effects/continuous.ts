import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { FEEL } from '../../config/feel';
import { JET } from '../../config/tool-feel';
import type { Particles } from '../particles';
import type { ToolView } from '../tool-view';
import { createSuctionStream } from './suction-stream';
import { createWaterJet } from './water-jet';

const mouth = new Vector3();

/** O que as ferramentas de efeito contínuo mostram enquanto o botão está segurado. */
export function createContinuousEffects(
  scene: Scene,
  camera: PerspectiveCamera,
  tool: ToolView,
  particles: Particles,
) {
  const jet = createWaterJet(scene);
  const stream = createSuctionStream(scene);
  let sinceSpray = 0;

  /** O bocal no mundo, a partir de onde ele aparece na tela. */
  const locate = (offset: readonly [number, number, number]): Vector3 => {
    camera.updateMatrixWorld();
    return camera.localToWorld(mouth.set(...offset));
  };

  return {
    /** `target` é o ponto mirado; null quando não se mira a pilha. */
    update(dtSeconds: number, target: Vector3 | null, color: number): void {
      const active = target ? tool.getContinuous() : null;
      const at = active ? locate(active.mouth) : null;
      jet.update(dtSeconds, active?.kind === 'water' ? at : null, target ?? mouth);
      stream.update(dtSeconds, active?.kind === 'air' ? at : null, target ?? mouth, color);
      sinceSpray += dtSeconds;
      if (active?.kind !== 'water' || !target || sinceSpray < JET.spraySeconds) return;
      sinceSpray = 0;
      particles.emit(target, FEEL.particles.perHit, JET.spray);
    },
  };
}
