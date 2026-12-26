import { SAVE } from '#configuracao/partida/salvamento';
import { takeSnapshot } from '#regras/partida/partida-salva';
import type { Platform } from '../platform/platform';
import { saveGame } from '../platform/save-game';
import type { Game } from './game';
import { createThrottle } from './throttle';

/** Salva depois de venda, compra e camada, e quando a página sai da frente. */
export function createAutosave(game: Game, platform: Platform) {
  const throttle = createThrottle(() => {
    // Sem nada jogado, não há partida para guardar.
    if (game.state.playSeconds === 0) return;
    saveGame(platform, takeSnapshot(game.state)).catch((error: unknown) => console.warn(error));
  }, SAVE.minSecondsBetweenSaves * 1000);

  game.bus.subscribe(({ type }) => {
    if (type === 'sold' || type === 'upgradeBought' || type === 'layerCleared') throttle.request();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) throttle.now();
  });
  window.addEventListener('pagehide', throttle.now);
  return {
    ...throttle,
    /** Grava e espera, para o "Salvar e sair". */
    async flush(): Promise<void> {
      if (game.state.playSeconds === 0) return;
      await saveGame(platform, takeSnapshot(game.state));
    },
  };
}
