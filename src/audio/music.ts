import { MUSIC, TRACKS, type TrackName } from '../config/music';
import { decode } from './decode';
import { nextBarTime } from './music-director';

interface Voice {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

function createVoice(context: AudioContext, output: AudioNode, buffer: AudioBuffer): Voice {
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.connect(gain).connect(output);
  return { source, gain };
}

function fade(voice: Voice, from: number, to: number, start: number): void {
  voice.gain.gain.setValueAtTime(from, start);
  voice.gain.gain.linearRampToValueAtTime(to, start + MUSIC.fadeSeconds);
}

/** Toca uma faixa por vez e passa de uma para outra no compasso, pelo relógio do áudio. */
export function createMusicPlayer(context: AudioContext, output: AudioNode) {
  const duck = context.createGain();
  duck.connect(output);
  const buffers = new Map<TrackName, AudioBuffer>();
  let current: (Voice & { name: TrackName }) | null = null;
  let wanted: TrackName | null = null;
  let startedAt = 0;

  const change = (name: TrackName | null): void => {
    const at = current ? nextBarTime(context.currentTime, startedAt) : context.currentTime;
    if (current) {
      fade(current, TRACKS[current.name].volume, 0, at);
      current.source.stop(at + MUSIC.fadeSeconds);
      current = null;
    }
    const buffer = name && buffers.get(name);
    if (!name || !buffer) return;
    const voice = createVoice(context, duck, buffer);
    voice.source.loop = TRACKS[name].loop;
    // As faixas do jogo entram no mesmo ponto da melodia em que a outra saiu.
    const offset = voice.source.loop && startedAt ? (at - startedAt) % buffer.duration : 0;
    fade(voice, 0, TRACKS[name].volume, at);
    voice.source.start(at, offset);
    startedAt = at - offset;
    current = { ...voice, name };
  };

  return {
    async load() {
      await Promise.all(
        (Object.keys(TRACKS) as TrackName[]).map(async (name) => {
          buffers.set(name, await decode(context, TRACKS[name].file));
        }),
      );
      change(wanted);
    },
    play(name: TrackName | null): void {
      if (name === wanted) return;
      wanted = name;
      if (buffers.size > 0) change(name);
    },
    /** Abaixa a música num prêmio e volta logo. */
    duck(): void {
      const now = context.currentTime;
      const back = now + MUSIC.duckSeconds;
      duck.gain.cancelScheduledValues(now);
      duck.gain.setTargetAtTime(MUSIC.duckVolume, now, 0.05);
      duck.gain.setValueAtTime(MUSIC.duckVolume, back);
      duck.gain.linearRampToValueAtTime(1, back + MUSIC.duckReturnSeconds);
    },
  };
}
