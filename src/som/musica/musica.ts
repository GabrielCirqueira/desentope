import { MUSIC, TRACKS, type TrackName } from '#configuracao/som/musicas';
import { decode } from '#som/motor/decodificar';
import { nextBarTime } from '#som/musica/escolha-da-musica';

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

function fade(voice: Voice, from: number, to: number, start: number, seconds: number): void {
  voice.gain.gain.setValueAtTime(from, start);
  voice.gain.gain.linearRampToValueAtTime(to, start + seconds);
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
    const crossing = [name, current?.name].some((track) =>
      MUSIC.regionTracks.includes(track ?? ''),
    );
    const seconds = crossing ? MUSIC.regionFadeSeconds : MUSIC.fadeSeconds;
    const wait = current !== null && !crossing;
    const at = wait ? nextBarTime(context.currentTime, startedAt) : context.currentTime;
    if (current) {
      fade(current, TRACKS[current.name].volume, 0, at, seconds);
      current.source.stop(at + seconds);
      current = null;
    }
    const buffer = name && buffers.get(name);
    if (!name || !buffer) return;
    const voice = createVoice(context, duck, buffer);
    voice.source.loop = TRACKS[name].loop;
    // As faixas do jogo entram no mesmo ponto da melodia em que a outra saiu.
    const offset = voice.source.loop && startedAt ? (at - startedAt) % buffer.duration : 0;
    fade(voice, 0, TRACKS[name].volume, at, seconds);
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
    /** Abaixa a música enquanto um prêmio toca e volta logo. */
    duck(seconds: number = MUSIC.duckSeconds, delaySeconds = 0): void {
      const now = context.currentTime + delaySeconds;
      const back = now + seconds;
      duck.gain.cancelScheduledValues(now);
      duck.gain.setTargetAtTime(MUSIC.duckVolume, now, 0.05);
      duck.gain.setValueAtTime(MUSIC.duckVolume, back);
      duck.gain.linearRampToValueAtTime(1, back + MUSIC.duckReturnSeconds);
    },
  };
}
