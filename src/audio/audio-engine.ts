import { AUDIO, SOUNDS, type SoundName } from '../config/sounds';
import { pickVariation } from './variation';

export interface Volumes {
  /** De 0 a 1. */
  master: number;
  music: number;
  effects: number;
  ambience: number;
}

export interface AudioEngine {
  load(): Promise<void>;
  /** O navegador só libera o som depois de um clique. */
  unlock(): void;
  play(name: SoundName, volumeScale?: number, delaySeconds?: number, pitch?: number): void;
  /** Toca sem parar no canal de mesmo nome. */
  loop(channel: 'music' | 'ambience'): void;
  setVolumes(volumes: Volumes): void;
  /** Liga ou desliga um som que se repete enquanto durar. */
  sustain(name: SoundName, on: boolean): void;
}

async function decode(context: AudioContext, file: string): Promise<AudioBuffer> {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`Falha ao carregar ${file}: ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
}

function createBuses(context: AudioContext) {
  const master = context.createGain();
  master.connect(context.destination);
  const bus = () => {
    const gain = context.createGain();
    gain.connect(master);
    return gain;
  };
  return { master, music: bus(), effects: bus(), ambience: bus() };
}

type Buffers = ReadonlyMap<SoundName, AudioBuffer[]>;

/** Sons que ligam, repetem e desligam, com passagem suave nas pontas. */
function createSustain(context: AudioContext, output: AudioNode, buffers: Buffers) {
  const playing = new Map<SoundName, { source: AudioBufferSourceNode; gain: GainNode }>();
  return (name: SoundName, on: boolean): void => {
    const current = playing.get(name);
    if (on === (current !== undefined)) return;
    const end = context.currentTime + AUDIO.sustainFadeSeconds;
    if (current) {
      current.gain.gain.linearRampToValueAtTime(0, end);
      current.source.stop(end);
      playing.delete(name);
      return;
    }
    const buffer = buffers.get(name)?.[0];
    if (!buffer || context.state !== 'running') return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(SOUNDS[name].volume, end);
    source.connect(gain).connect(output);
    source.start();
    playing.set(name, { source, gain });
  };
}

export function createAudioEngine(): AudioEngine {
  const context = new AudioContext();
  const buses = createBuses(context);
  const buffers = new Map<SoundName, AudioBuffer[]>();
  const last = new Map<SoundName, number>();
  const voices: AudioBufferSourceNode[] = [];

  const connect = (buffer: AudioBuffer, volume: number, output: AudioNode) => {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain).connect(output);
    return source;
  };

  const start = (buffer: AudioBuffer, volume: number, delay: number, pitch: number): void => {
    // Passou do limite, a voz mais antiga cede o lugar.
    if (voices.length >= AUDIO.maxVoices) voices.shift()?.stop();
    const source = connect(buffer, volume, buses.effects);
    const spread = AUDIO.maxPitch - AUDIO.minPitch;
    source.playbackRate.value = (AUDIO.minPitch + Math.random() * spread) * pitch;
    source.onended = () => {
      const index = voices.indexOf(source);
      if (index >= 0) voices.splice(index, 1);
    };
    voices.push(source);
    source.start(context.currentTime + delay);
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
    play(name, volumeScale = 1, delaySeconds = 0, pitch = 1) {
      const variations = buffers.get(name);
      if (!variations || context.state !== 'running') return;
      const index = pickVariation(variations.length, last.get(name) ?? -1, Math.random());
      last.set(name, index);
      const buffer = variations[index];
      if (buffer) start(buffer, SOUNDS[name].volume * volumeScale, delaySeconds, pitch);
    },
    loop(channel) {
      const buffer = buffers.get(channel)?.[0];
      if (!buffer) return;
      const source = connect(buffer, SOUNDS[channel].volume, buses[channel]);
      source.loop = true;
      source.start();
    },
    sustain: createSustain(context, buses.effects, buffers),
    setVolumes(volumes) {
      for (const [name, value] of Object.entries(volumes)) {
        buses[name as keyof Volumes].gain.value = value;
      }
    },
  };
}
