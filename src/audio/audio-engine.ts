import { AUDIO, SOUNDS, type SoundName } from '../config/sounds';
import { pickVariation } from './variation';

export interface AudioEngine {
  load(): Promise<void>;
  /** O navegador só libera o som depois de um clique. */
  unlock(): void;
  play(name: SoundName, volumeScale?: number, delaySeconds?: number): void;
}

async function decode(context: AudioContext, file: string): Promise<AudioBuffer> {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`Falha ao carregar ${file}: ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
}

export function createAudioEngine(): AudioEngine {
  const context = new AudioContext();
  const buffers = new Map<SoundName, AudioBuffer[]>();
  const last = new Map<SoundName, number>();
  const voices: AudioBufferSourceNode[] = [];

  const start = (buffer: AudioBuffer, volume: number, delaySeconds: number): void => {
    // Passou do limite, a voz mais antiga cede o lugar.
    if (voices.length >= AUDIO.maxVoices) voices.shift()?.stop();
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = AUDIO.minPitch + Math.random() * (AUDIO.maxPitch - AUDIO.minPitch);
    gain.gain.value = volume;
    source.connect(gain).connect(context.destination);
    source.onended = () => {
      const index = voices.indexOf(source);
      if (index >= 0) voices.splice(index, 1);
    };
    voices.push(source);
    source.start(context.currentTime + delaySeconds);
  };

  return {
    async load() {
      const names = Object.keys(SOUNDS) as SoundName[];
      await Promise.all(
        names.map(async (name) => {
          const files = SOUNDS[name].files;
          buffers.set(name, await Promise.all(files.map((file) => decode(context, file))));
        }),
      );
    },
    unlock() {
      if (context.state !== 'suspended') return;
      context.resume().catch((error: unknown) => console.warn(error));
    },
    play(name, volumeScale = 1, delaySeconds = 0) {
      const variations = buffers.get(name);
      if (!variations || context.state !== 'running') return;
      const index = pickVariation(variations.length, last.get(name) ?? -1, Math.random());
      last.set(name, index);
      const buffer = variations[index];
      if (buffer) start(buffer, SOUNDS[name].volume * volumeScale, delaySeconds);
    },
  };
}
