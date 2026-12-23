import { AUDIO, SOUNDS, type SoundName } from '../config/sounds';
import { pickVariation } from './variation';
import { pickVictim } from './voices';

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
  /** A música, sem parar. */
  loop(channel: 'music'): void;
  /** Abafa o mundo, com uma tela aberta por cima. */
  setMuffled(on: boolean): void;
  setVolumes(volumes: Volumes): void;
  /** Liga ou desliga um som que se repete enquanto durar; `level` ajusta o volume. */
  sustain(name: SoundName, on: boolean, level?: number): void;
}

async function decode(context: AudioContext, file: string): Promise<AudioBuffer> {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`Falha ao carregar ${file}: ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
}

function createBuses(context: AudioContext) {
  const master = context.createGain();
  master.connect(context.destination);
  // Efeitos e ambiente passam por um filtro, aberto quase sempre.
  const muffle = context.createBiquadFilter();
  muffle.type = 'lowpass';
  muffle.frequency.value = AUDIO.openHertz;
  muffle.connect(master);
  const bus = (output: AudioNode) => {
    const gain = context.createGain();
    gain.connect(output);
    return gain;
  };
  return { master, muffle, music: bus(master), effects: bus(muffle), ambience: bus(muffle) };
}

type Buffers = ReadonlyMap<SoundName, AudioBuffer[]>;
type Playing = Map<SoundName, { source: AudioBufferSourceNode; gain: GainNode }>;

/** Sons que ligam, repetem e desligam, com passagem suave nas pontas. */
function createSustain(context: AudioContext, output: AudioNode, buffers: Buffers) {
  const playing: Playing = new Map();
  return (name: SoundName, on: boolean, level = 1): void => {
    const current = playing.get(name);
    const end = context.currentTime + AUDIO.sustainFadeSeconds;
    if (current) {
      current.gain.gain.linearRampToValueAtTime(on ? SOUNDS[name].volume * level : 0, end);
      if (on) return;
      current.source.stop(end);
      playing.delete(name);
      return;
    }
    const buffer = buffers.get(name)?.[0];
    if (!on || !buffer || context.state !== 'running') return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(SOUNDS[name].volume * level, end);
    source.connect(gain).connect(output);
    source.start();
    playing.set(name, { source, gain });
  };
}

/** Toques curtos, com o limite de canais e a prioridade de cada um. */
function createVoices(context: AudioContext, output: AudioNode) {
  const voices: { source: AudioBufferSourceNode; priority: number }[] = [];
  return (buffer: AudioBuffer, volume: number, delay: number, pitch: number, priority: number) => {
    if (voices.length >= AUDIO.maxVoices) {
      const victim = pickVictim(
        voices.map((voice) => voice.priority),
        priority,
      );
      if (victim < 0) return;
      voices.splice(victim, 1)[0]?.source.stop();
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain).connect(output);
    const spread = AUDIO.maxPitch - AUDIO.minPitch;
    source.playbackRate.value = (AUDIO.minPitch + Math.random() * spread) * pitch;
    const voice = { source, priority };
    source.onended = () => {
      const index = voices.indexOf(voice);
      if (index >= 0) voices.splice(index, 1);
    };
    voices.push(voice);
    source.start(context.currentTime + delay);
  };
}

export function createAudioEngine(): AudioEngine {
  const context = new AudioContext();
  const buses = createBuses(context);
  const buffers = new Map<SoundName, AudioBuffer[]>();
  const last = new Map<SoundName, number>();
  const start = createVoices(context, buses.effects);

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
      const { volume, priority } = SOUNDS[name];
      if (buffer) start(buffer, volume * volumeScale, delaySeconds, pitch, priority);
    },
    loop(channel) {
      const buffer = buffers.get(channel)?.[0];
      if (!buffer) return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = SOUNDS[channel].volume;
      source.connect(gain).connect(buses[channel]);
      source.start();
    },
    setMuffled(on) {
      const target = on ? AUDIO.muffleHertz : AUDIO.openHertz;
      buses.muffle.frequency.setTargetAtTime(target, context.currentTime, 0.1);
    },
    sustain: createSustain(context, buses.effects, buffers),
    setVolumes(volumes) {
      for (const [name, value] of Object.entries(volumes)) {
        buses[name as keyof Volumes].gain.value = value;
      }
    },
  };
}
