import { createThrottle } from '#aplicacao/ciclo/intervalo-minimo';
import type { Game } from '#aplicacao/ciclo/jogo';
import { SAVE } from '#configuracao/partida/salvamento';
import { saveGame } from '#plataforma/partida-salva/guardar-e-abrir';
import type { Platform } from '#plataforma/plataforma';
import { takeSnapshot } from '#regras/partida/partida-salva';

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
