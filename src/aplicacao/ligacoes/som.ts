import type { Screen } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Game } from '#aplicacao/ciclo/jogo';
import { PLAYER } from '#configuracao/jogador/corpo';
import type { FloorToolKind } from '#configuracao/lodo/escovoes';
import type { SoundName } from '#configuracao/som/sons';
import { AUDIO } from '#configuracao/som/sons';
import { getTool } from '#regras/comercio/numeros-das-melhorias';
import { getFloorTool } from '#regras/lodo/escovao';
import { getCleanPercent } from '#regras/partida/progresso';
import { createAmbience } from '#som/lugar/som-do-lugar';
import { type AudioEngine, createAudioEngine } from '#som/motor/motor-de-som';
import { pickTrack } from '#som/musica/escolha-da-musica';
import { createSoundReactions, type Played } from '#som/reacoes/reacoes';

export function startAudio(game: Game): AudioEngine {
  const audio = createAudioEngine();
  for (const loading of [audio.load(), audio.music.load()]) {
    loading.catch((error: unknown) => console.warn(error));
  }
  for (const type of ['mousedown', 'keydown']) {
    window.addEventListener(type, () => audio.unlock());
  }
  const played = (): Played => ({
    damage: game.state.damage,
    tool: getTool(game.state.levels.strength),
    describe(index) {
      const target = game.state.targets[index];
      if (!target) return null;
      return { kind: target.kind, model: target.model };
    },
  });
  game.bus.subscribe(createSoundReactions(audio, played));
  return audio;
}

const FLOOR_LOOPS: Record<FloorToolKind, SoundName> = {
  brush: 'floorScrub',
  broom: 'floorBroom',
  mop: 'floorScrub',
  squeegee: 'floorJet',
  washer: 'floorJet',
  machine: 'floorJet',
};

/** Correndo, a ferramenta soa um pouco mais aguda. */
function createPace(game: Game) {
  let x = 0;
  let z = 0;
  return (dtSeconds: number): number => {
    const { player } = game.state;
    const speed = Math.hypot(player.x - x, player.z - z) / Math.max(dtSeconds, 1e-3);
    x = player.x;
    z = player.z;
    const share = Math.min(1, speed / PLAYER.runMetersPerSecond);
    return 1 + AUDIO.speedPitch * share;
  };
}

/** A ferramenta soa baixo no limpo e cheia no sujo; a cada 1% da praça, um prêmio baixinho. */
function createFloorSounds(audio: AudioEngine, game: Game) {
  let playing: SoundName = 'floorScrub';
  let percent = -1;
  let prizedAt = Number.NEGATIVE_INFINITY;
  const pace = createPace(game);
  /** A cada quarto o prêmio é o especial; entre os de 1%, um intervalo mínimo. */
  const prize = (now: number): void => {
    // Partida nova ou carregada só acerta o número, sem prêmio.
    if (percent < 0 || now !== percent + 1) return;
    if (now % 25 === 0) {
      audio.play('cleanQuarter');
      return;
    }
    const time = performance.now() / 1000;
    if (time - prizedAt < AUDIO.cleanStepGapSeconds) return;
    prizedAt = time;
    audio.play('cleanStep');
  };
  return (held: boolean, dtSeconds: number): void => {
    const { state } = game;
    const wanted = FLOOR_LOOPS[getFloorTool(state).kind];
    if (wanted !== playing) audio.sustain(playing, false);
    playing = wanted;
    const level = state.floorTool.removed > 0 ? 1 : AUDIO.cleanPassVolume;
    audio.sustain(playing, held && state.floorTool.wiping, level, pace(dtSeconds));
    const now = Math.floor(getCleanPercent(state));
    prize(now);
    percent = now;
  };
}

/** O que soa a cada quadro: o lugar, a ferramenta ligada e o abafado das telas. */
export function createFrameSounds(audio: AudioEngine, game: Game) {
  const ambience = createAmbience(audio);
  const floor = createFloorSounds(audio, game);
  let shown: Screen | null = null;
  let last = performance.now();
  return (held: boolean, screen: Screen, inMenu: boolean): void => {
    const now = performance.now();
    const dtSeconds = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (screen === 'shop' && shown !== 'shop') audio.play('shopOpen');
    shown = screen;
    audio.music.play(pickTrack(game.state, inMenu));
    const tool = getTool(game.state.levels.strength);
    const on = held && !game.state.finished;
    floor(on, dtSeconds);
    audio.sustain('suction', on && tool === 'suction');
    const aimed = game.state.targets[game.state.aimTarget] !== undefined;
    audio.sustain('rakeLoop', on && game.state.tools.held === 'rake' && aimed);
    audio.sustain('bigStrain', on && game.state.targets[game.state.aimTarget]?.kind === 'big');
    audio.setMuffled(screen === 'shop' || screen === 'collection');
    ambience(game.state, dtSeconds);
  };
}

/** Clique em botão das telas; botão sem dinheiro avisa com outro som. */
export function listenButtons(ui: HTMLElement, audio: AudioEngine): void {
  ui.addEventListener('pointerdown', (event) => {
    const button = (event.target as HTMLElement).closest('button');
    if (button) audio.play(button.disabled ? 'noMoney' : 'button');
  });
}
