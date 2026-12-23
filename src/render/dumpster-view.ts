import { type Object3D, type Scene, Vector3 } from 'three';
import { SALE_VIEW } from '../config/interactions';
import { TIMING } from '../config/timing';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import { getStats } from '../sim/stats';
import { createFallingPieces } from './falling-pieces';
import type { ModelStore } from './model-loader';
import { createSaleDisplay } from './sale-display';

function getPart(dumpster: Object3D, name: string): Object3D {
  const part = dumpster.getObjectByName(name);
  if (!part) throw new Error(`A coleta não tem a parte ${name}`);
  // A praça congela o que é parado; estas partes se mexem.
  part.matrixAutoUpdate = true;
  return part;
}

export function createDumpsterView(
  scene: Scene,
  models: ModelStore,
  dumpster: Object3D,
  layerCount: number,
) {
  const bin = getPart(dumpster, 'bin');
  const needle = getPart(dumpster, 'needle');
  const anchor = getPart(dumpster, 'display');
  const display = createSaleDisplay(anchor);
  const dropPoint = getPart(dumpster, 'drop-point').getWorldPosition(new Vector3());
  const falling = createFallingPieces(scene, models, layerCount);
  anchor.updateMatrixWorld(true);
  display.show(0);
  let left = 0;
  let money = 0;
  let fill = 0;
  let sinceDisplay = 0;

  const animate = (dtSeconds: number): void => {
    left = Math.max(0, left - dtSeconds);
    const progress = 1 - left / TIMING.saleAnimationSeconds;
    const phase = progress * TIMING.saleAnimationSeconds * SALE_VIEW.wobblesPerSecond;
    const strength = left > 0 ? SALE_VIEW.wobbleRadians : 0;
    bin.rotation.z = Math.sin(phase * Math.PI * 2) * strength;
    needle.rotation.z = SALE_VIEW.needleRadians * (1 - 2 * fill * progress);
    sinceDisplay += dtSeconds;
    if (sinceDisplay >= SALE_VIEW.displayUpdateSeconds || left === 0) {
      sinceDisplay = 0;
      display.show(Math.round(money * progress));
    }
    // O visor está numa parte congelada: atualiza a matriz do painel.
    anchor.updateMatrixWorld(true);
  };

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'sold') return;
      left = TIMING.saleAnimationSeconds;
      money = event.money;
      fill = Math.min(1, event.pieces / getStats(state.levels).capacity);
      falling.start(state.layerIndex, event.pieces, dropPoint);
    },
    update(dtSeconds: number): void {
      falling.update(dtSeconds);
      if (left > 0) animate(dtSeconds);
    },
  };
}
