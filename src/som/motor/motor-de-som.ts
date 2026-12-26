import { AUDIO, FANFARES, SOUNDS, type Sound, type SoundName } from '#configuracao/som/sons';
import { pickVictim } from '#som/motor/canais';
import { decode } from '#som/motor/decodificar';
import { pickVariation } from '#som/motor/variacao';
import { createFanfareQueue } from '#som/musica/fila-de-fanfarras';
import { createMusicPlayer } from '#som/musica/musica';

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
  /** `pan`: de -1 (esquerda) a 1 (direita). */
  play(
    name: SoundName,
    volumeScale?: number,
    delaySeconds?: number,
    pitch?: number,
    pan?: number,
  ): void;
  music: ReturnType<typeof createMusicPlayer>;
  /** Abafa o mundo, com uma tela aberta por cima. */
  setMuffled(on: boolean): void;
  setVolumes(volumes: Volumes): void;
  /** Liga ou desliga um som que se repete enquanto durar; `level` ajusta o volume. */
  sustain(name: SoundName, on: boolean, level?: number, rate?: number): void;
  /** De 0 (ambiente abafado) a 1 (aberto). */
  setAmbienceOpen(open: number): void;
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
  // O ambiente abre conforme a praça é limpa.
  const open = context.createBiquadFilter();
  open.type = 'lowpass';
  open.frequency.value = AUDIO.ambienceClosedHertz;
  open.connect(muffle);
  return { master, muffle, open, music: bus(master), effects: bus(muffle), ambience: bus(open) };
}

type Outputs = (name: SoundName) => AudioNode;
type Buffers = ReadonlyMap<SoundName, AudioBuffer[]>;
type Playing = Map<SoundName, { source: AudioBufferSourceNode; gain: GainNode }>;

/** Sons que ligam, repetem e desligam, com passagem suave nas pontas. */
function createSustain(context: AudioContext, output: Outputs, buffers: Buffers) {
  const playing: Playing = new Map();
  return (name: SoundName, on: boolean, level = 1, rate = 1): void => {
    const current = playing.get(name);
    const fade = on ? AUDIO.sustainInSeconds : AUDIO.sustainOutSeconds;
    const end = context.currentTime + fade;
    if (current) {
      current.source.playbackRate.value = rate;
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
    source.playbackRate.value = rate;
    source.connect(gain).connect(output(name));
    source.start();
    playing.set(name, { source, gain });
  };
}

/** Toques curtos, com o limite de canais e a prioridade de cada um. */
function createVoices(context: AudioContext) {
  const voices: { source: AudioBufferSourceNode; priority: number }[] = [];
  return (
    output: AudioNode,
    buffer: AudioBuffer,
    volume: number,
    delay: number,
    pitch: number,
    priority: number,
    pan = 0,
    spread: number = AUDIO.maxPitch - AUDIO.minPitch,
  ) => {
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
    if (pan === 0) source.connect(gain).connect(output);
    else source.connect(gain).connect(new StereoPannerNode(context, { pan })).connect(output);
    source.playbackRate.value = (1 - spread / 2 + Math.random() * spread) * pitch;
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
  const start = createVoices(context);
  const output: Outputs = (name) =>
    (SOUNDS[name] as Sound).bus === 'ambience' ? buses.ambience : buses.effects;

  const music = createMusicPlayer(context, buses.music);
  const queue = createFanfareQueue();
  /** A fanfarra entra na fila e a música abaixa enquanto ela toca. */
  const fanfare = (name: SoundName, delay: number, seconds: number): number => {
    if (!FANFARES.includes(name)) return delay;
    const wait = queue(context.currentTime, delay, seconds);
    music.duck(seconds, wait);
    return wait;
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
    play(name, volumeScale = 1, delaySeconds = 0, pitch = 1, pan = 0) {
      const variations = buffers.get(name);
      if (!variations || context.state !== 'running') return;
      const index = pickVariation(variations.length, last.get(name) ?? -1, Math.random());
      last.set(name, index);
      const buffer = variations[index];
      const sound: Sound = SOUNDS[name];
      const gain = sound.volume * volumeScale;
      if (buffer)
        start(
          output(name),
          buffer,
          gain,
          fanfare(name, delaySeconds, buffer.duration),
          pitch,
          sound.priority,
          pan,
          sound.pitchSpread,
        );
    },
    setMuffled(on) {
      const target = on ? AUDIO.muffleHertz : AUDIO.openHertz;
      buses.muffle.frequency.setTargetAtTime(target, context.currentTime, 0.1);
    },
    music,
    sustain: createSustain(context, output, buffers),
    setAmbienceOpen(open) {
      const hertz =
        AUDIO.ambienceClosedHertz * (AUDIO.openHertz / AUDIO.ambienceClosedHertz) ** open;
      buses.open.frequency.setTargetAtTime(hertz, context.currentTime, 0.5);
    },
    setVolumes(volumes) {
      for (const [name, value] of Object.entries(volumes)) {
        buses[name as keyof Volumes].gain.value = value;
      }
    },
  };
}
