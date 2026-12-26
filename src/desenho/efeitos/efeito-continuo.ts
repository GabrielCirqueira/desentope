import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { JET } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';
import { createSuctionStream } from '#desenho/efeitos/fluxo-da-succao';
import { createWaterJet } from '#desenho/efeitos/jato-de-agua';
import type { Particles } from '#desenho/efeitos/particulas';
import type { ToolView } from '#desenho/ferramentas/comum/ferramenta-na-mao';

const mouth = new Vector3();
const drop = new Vector3();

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

  /** Nível 10: a água espirra em roda, e se vê até onde ela lava. */
  function splashAround(target: Vector3, meters: number): void {
    for (let i = 0; i < JET.aroundDrops; i++) {
      const angle = ((i + Math.random()) / JET.aroundDrops) * Math.PI * 2;
      drop.set(Math.cos(angle), 0, Math.sin(angle)).multiplyScalar(meters);
      particles.emit(drop.add(target), JET.perDrop, JET.spray);
    }
  }

  return {
    /** `target` é o ponto mirado, ou null. `water` diz o leque do jato e até onde ele espirra. */
    update(
      dtSeconds: number,
      target: Vector3 | null,
      color: number,
      water: { fanMeters: number; aroundMeters: number },
    ): void {
      const active = target ? tool.getContinuous() : null;
      const at = active ? locate(active.mouth) : null;
      jet.update(dtSeconds, active?.kind === 'water' ? at : null, target ?? mouth, water.fanMeters);
      stream.update(dtSeconds, active?.kind === 'air' ? at : null, target ?? mouth, color);
      sinceSpray += dtSeconds;
      if (active?.kind !== 'water' || !target || sinceSpray < JET.spraySeconds) return;
      sinceSpray = 0;
      particles.emit(target, FEEL.particles.perHit, JET.spray);
      if (water.aroundMeters > 0) splashAround(target, water.aroundMeters);
    },
  };
}
