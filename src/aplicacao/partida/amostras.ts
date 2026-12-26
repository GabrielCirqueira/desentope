import type { Game } from '#aplicacao/ciclo/jogo';
import { UPGRADE_IDS } from '#configuracao/comercio/melhorias';
import { SAMPLES } from '#configuracao/partida/amostras';
import { type Platform, readSafely, writeSafely } from '#plataforma/plataforma';
import type { GameState } from '#regras/partida/estado';
import { getRemainingPieces } from '#regras/partida/progresso';

const SAMPLES_KEY = 'samples.v1';

interface Sample {
  minute: number;
  dirtLeft: number;
  money: number;
  levels: Record<string, number>;
}

/** Uma amostra a cada 5 minutos de jogo, no armazenamento local. Nada sai do computador. */
export function createSampler(platform: Platform, game: Game): void {
  let list: Sample[] = [];
  let next = SAMPLES.everySeconds;
  const loaded = readSafely(platform, SAMPLES_KEY).then((text) => {
    try {
      const parsed: unknown = text ? JSON.parse(text) : [];
      if (Array.isArray(parsed)) list = parsed.slice(-SAMPLES.maxCount) as Sample[];
    } catch (error) {
      console.warn('As amostras de ritmo estavam quebradas e foram descartadas.', error);
    }
  });
  const frame = (state: GameState): void => {
    // Partida nova (o relógio voltou): recomeça a contar.
    if (state.playSeconds < next - SAMPLES.everySeconds) next = SAMPLES.everySeconds;
    if (state.playSeconds < next) return;
    next += SAMPLES.everySeconds;
    const levels: Record<string, number> = {};
    for (const id of UPGRADE_IDS) levels[id] = state.levels[id];
    list.push({
      minute: Math.round(state.playSeconds / 60),
      dirtLeft: getRemainingPieces(state),
      money: state.money,
      levels,
    });
    list = list.slice(-SAMPLES.maxCount);
    const text = JSON.stringify(list);
    loaded
      .then(() => writeSafely(platform, SAMPLES_KEY, text))
      .catch((error: unknown) => console.warn(error));
  };
  // Eventos chegam o tempo todo ao jogar; o relógio da partida é o que decide quando amostrar.
  game.bus.subscribe(() => frame(game.state));
}
