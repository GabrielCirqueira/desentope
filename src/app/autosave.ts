import { SAVE } from '../config/save';
import type { Platform } from '../platform/platform';
import { saveGame } from '../platform/save-game';
import { takeSnapshot } from '../sim/snapshot';
import type { Game } from './game';
import { createThrottle } from './throttle';

/** Salva depois de venda, compra e camada, e quando a página sai da frente. */
export function createAutosave(game: Game, platform: Platform) {
  const throttle = createThrottle(() => {
    // Sem nada jogado, não há partida para guardar.
    if (game.state.playSeconds === 0) return;
    saveGame(platform, takeSnapshot(game.state)).catch((error: unknown) => console.warn(error));
  }, SAVE.minSecondsBetweenSaves * 1000);

  if (!SAVE.enabled) return throttle;
  game.bus.subscribe(({ type }) => {
    if (type === 'sold' || type === 'upgradeBought' || type === 'layerCleared') throttle.request();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) throttle.now();
  });
  window.addEventListener('pagehide', throttle.now);
  return throttle;
}
