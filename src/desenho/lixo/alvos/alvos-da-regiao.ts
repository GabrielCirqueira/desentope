// Os alvos da região em que a pessoa está: ao trocar de região a reserva é refeita, porque cada
// região tem a lista dela (lote 10, tópico 186).
import type { PerspectiveCamera, Scene } from 'three';
import { TARGET_COUNT } from '#configuracao/lixo/areas-da-praca';
import type { QualityPreset } from '#configuracao/qualidade/niveis';
import type { RegionId } from '#configuracao/regioes/regioes';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createTargetsView, type TargetsView } from '#desenho/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { regionData } from '#regras/regioes/dados-da-regiao';

export function createTargetsHost(scene: Scene, models: ModelStore, preset: QualityPreset) {
  let region: RegionId = 'plaza';
  const make = (count: number): TargetsView =>
    createTargetsView(scene, models, preset, count, regionData(region));
  let view = make(TARGET_COUNT);
  return {
    update(state: GameState, camera: PerspectiveCamera, water: number, seconds: number): void {
      if (state.region !== region) {
        view.dispose();
        region = state.region;
        view = make(Math.max(TARGET_COUNT, state.targets.length));
      }
      view.update(state.targets, camera, water, state.aimTarget, seconds);
    },
    react(event: GameEvent, state: GameState): void {
      view.react(event, state);
    },
  };
}
