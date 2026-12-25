// Os alvos da região em que a pessoa está: ao trocar de região a reserva é refeita, porque cada
// região tem a lista dela (lote 10, tópico 186).
import type { PerspectiveCamera, Scene } from 'three';
import { TARGET_COUNT } from '../config/areas';
import type { QualityPreset } from '../config/quality';
import type { RegionId } from '../config/regions';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';
import { createTargetsView, type TargetsView } from './targets-view';

export function createTargetsHost(scene: Scene, models: ModelStore, preset: QualityPreset) {
  const make = (count: number): TargetsView => createTargetsView(scene, models, preset, count);
  let view = make(TARGET_COUNT);
  let region: RegionId = 'plaza';
  return {
    update(state: GameState, camera: PerspectiveCamera, water: number, seconds: number): void {
      if (state.region !== region) {
        view.dispose();
        view = make(Math.max(TARGET_COUNT, state.targets.length));
        region = state.region;
      }
      view.update(state.targets, camera, water, state.aimTarget, seconds);
    },
    react(event: GameEvent, state: GameState): void {
      view.react(event, state);
    },
  };
}
