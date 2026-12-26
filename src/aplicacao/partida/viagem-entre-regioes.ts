// A ida de uma região a outra: a carga antes do portão e a troca atrás da cortina.

import type { Game } from '#aplicacao/ciclo/jogo';
import { PLAZA_PORTALS, PORTAL, type RegionId } from '#configuracao/regioes/regioes';
import type { SceneView } from '#desenho/cena/cena';
import type { Hud } from '#interface/painel/painel';
import { t } from '#textos/textos';

/** Perto do portão de uma região aberta (15 m), baixa os modelos dela: a troca já não espera. */
export function createGatePreload(view: SceneView, game: Game): () => void {
  const asked = new Set<RegionId>();
  return () => {
    const { state } = game;
    if (state.region !== 'plaza') return;
    for (const portal of PLAZA_PORTALS) {
      if (asked.has(portal.to) || !state.regionsOpen.includes(portal.to)) continue;
      if (Math.hypot(state.player.x - portal.x, state.player.z - portal.z) > PORTAL.preloadMeters)
        continue;
      asked.add(portal.to);
      view.prepareRegion(portal.to).catch((error: unknown) => {
        asked.delete(portal.to);
        console.warn(error);
      });
    }
  };
}

/** A troca de região, atrás da cortina: o portão e o mapa da cidade chamam isto. */
export function goToRegion(hud: Hud, game: Game, view: SceneView, region: RegionId): void {
  hud.curtain.play(t(`region.${region}`), async () => {
    await view.prepareRegion(region);
    game.dispatch({ type: 'enterRegion', region });
  });
}

export function exposeRegionHook(hud: Hud, game: Game, view: SceneView): void {
  game.bus.subscribe((event) => {
    if (event.type === 'regionEnter') goToRegion(hud, game, view, event.region);
    // O final termina na praça, com todo mundo em volta da fonte.
    if (event.type === 'cityCleaned' && game.state.region !== 'plaza')
      goToRegion(hud, game, view, 'plaza');
  });
  if (!import.meta.env.DEV) return;
  Object.assign(window, {
    __enterRegion: (region: RegionId) => goToRegion(hud, game, view, region),
  });
}
