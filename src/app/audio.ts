import { createAmbience } from '../audio/ambience';
import { type AudioEngine, createAudioEngine } from '../audio/audio-engine';
import { pickTrack } from '../audio/music-director';
import { createSoundReactions } from '../audio/sound-reactions';
import { getTool } from '../sim/stats';
import type { Game } from './game';
import type { Screen } from './screens';

export function startAudio(game: Game): AudioEngine {
  const audio = createAudioEngine();
  for (const loading of [audio.load(), audio.music.load()]) {
    loading.catch((error: unknown) => console.warn(error));
  }
  for (const type of ['mousedown', 'keydown']) {
    window.addEventListener(type, () => audio.unlock());
  }
  const played = () => ({ damage: game.state.damage, tool: getTool(game.state.levels.strength) });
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
    audio.sustain('hose', on && tool === 'hose');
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
