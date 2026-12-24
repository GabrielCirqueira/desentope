import { createAmbience } from '../audio/ambience';
import { type AudioEngine, createAudioEngine } from '../audio/audio-engine';
import { pickTrack } from '../audio/music-director';
import { createSoundReactions, type Played } from '../audio/sound-reactions';
import { REACH } from '../config/loose';
import { bigProgress } from '../sim/big-objects';
import { getTool } from '../sim/stats';
import type { Target } from '../sim/targets';
import type { Game } from './game';
import type { Screen } from './screens';

/** O terço em que o objeto grande está: 0, 1 ou 2. */
function bigStage(target: Target): number {
  return target.kind === 'big' ? Math.min(2, Math.floor(bigProgress(target) * 3)) : 0;
}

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
      return { kind: target.kind, stage: bigStage(target) };
    },
  });
  game.bus.subscribe(createSoundReactions(audio, played));
  return audio;
}

/** O que soa a cada quadro: o lugar, a ferramenta ligada e o abafado das telas. */
export function createFrameSounds(audio: AudioEngine, game: Game) {
  const ambience = createAmbience(audio);
  return (held: boolean, screen: Screen, inMenu: boolean): void => {
    audio.music.play(pickTrack(game.state, inMenu));
    const tool = getTool(game.state.levels.strength);
    const on = held && !game.state.finished;
    const aimed = game.state.targets[game.state.aimTarget]?.kind;
    audio.sustain('scrub', on && aimed === 'dirt');
    const sweeping = game.state.sweeping && !game.state.finished;
    const blower = game.state.levels.reach >= REACH.blowerLevel;
    audio.sustain('sweep', sweeping && !blower);
    audio.sustain('blower', sweeping && blower);
    audio.sustain('suction', on && tool === 'suction');
    audio.setMuffled(screen === 'shop' || screen === 'collection');
    ambience(game.state);
  };
}

/** Clique em botão das telas; botão sem dinheiro avisa com outro som. */
export function listenButtons(ui: HTMLElement, audio: AudioEngine): void {
  ui.addEventListener('pointerdown', (event) => {
    const button = (event.target as HTMLElement).closest('button');
    if (button) audio.play(button.disabled ? 'noMoney' : 'button');
  });
}
