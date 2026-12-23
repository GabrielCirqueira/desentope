import type { AudioEngine } from './audio-engine';

/** Uma música em repetição. O som da praça fica em `ambience.ts`. */
export function startMusic(audio: AudioEngine): void {
  audio.loop('music');
}
