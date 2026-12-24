// A praça começa abafada e quase vazia, e ganha um som a cada área limpa.
import { NATURE as N } from '../config/nature';
import { AREA_CENTERS } from '../config/placement';
import { REVIVAL } from '../config/revival';
import type { SoundName } from '../config/sounds';
import { isAreaCleared } from '../sim/areas';
import { getCleanPercent } from '../sim/progress';
import type { GameState } from '../sim/state';
import type { AudioEngine } from './audio-engine';

const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const between = (range: readonly [number, number]) => mix(range[0], range[1], Math.random());

/** De 1 (em cima) a 0 (longe). */
function near({ player }: GameState, x: number, z: number): number {
  return Math.max(0, 1 - Math.hypot(player.x - x, player.z - z) / N.hearMeters);
}

function nearAreaCenter(state: GameState, area: number): number {
  const [x, z] = AREA_CENTERS[area] ?? [0, 0];
  return near(state, x, z);
}

/** O ralo já aberto mais perto: é nele que a água corre. */
function nearOpenDrain(state: GameState): number {
  let best = 0;
  for (const target of state.targets) {
    if (target.kind !== 'drain' || target.piecesLeft > 0) continue;
    best = Math.max(best, near(state, target.x, target.z));
  }
  return best;
}

function loops(audio: AudioEngine, state: GameState, cleared: boolean[]): void {
  const share = cleared.filter(Boolean).length / cleared.length;
  const finale = state.finale.stage === 'done';
  const hold = (name: SoundName, level: number) => audio.sustain(name, level > 0, level);
  hold('wind', mix(N.wind.from, N.wind.to, share));
  hold('city', mix(N.city.from, N.city.to, share));
  const water = state.waterMeters > 0;
  hold('stillWater', water ? 1 - share : 0);
  hold('runningWater', water ? nearOpenDrain(state) : 0);
  const birds = finale ? N.birdsong.finale : mix(N.birdsong.from, N.birdsong.to, share);
  hold('birdsong', cleared[N.areas.leaves] ? birds : 0);
  hold('chatter', cleared[N.areas.wood] ? nearAreaCenter(state, N.areas.wood) : 0);
  const fountain = near(state, REVIVAL.fountain.x, REVIVAL.fountain.z);
  hold('fountain', cleared[N.areas.concrete] ? fountain : 0);
  hold('crickets', finale ? 1 : 0);
}

type Life = keyof typeof N.life;

function playLife(audio: AudioEngine, name: Life, delaySeconds = 0): void {
  const side = Math.random() * 2 - 1;
  audio.play(name, between(N.volume), delaySeconds, between(N.pitch), side);
}

/** Pássaro, cachorro, bicicleta e sino, cada um no seu intervalo. */
function createLife(audio: AudioEngine) {
  const waits = new Map<Life, number>();
  return (cleared: boolean[], dtSeconds: number): void => {
    for (const name of Object.keys(N.life) as Life[]) {
      const { area, everySeconds } = N.life[name];
      if (!cleared[area]) continue;
      const busy = name === 'bird' && cleared[N.areas.bottles];
      const left = (waits.get(name) ?? between(everySeconds)) - dtSeconds;
      if (left > 0) waits.set(name, left);
      else {
        playLife(audio, name);
        waits.set(name, between(busy ? N.busyBirdsSeconds : everySeconds));
      }
    }
  };
}

export function createNature(audio: AudioEngine) {
  const life = createLife(audio);
  let before: boolean[] | null = null;
  return (state: GameState, dtSeconds: number): void => {
    const cleared = state.areas.map((_, area) => isAreaCleared(state, area));
    for (const name of Object.keys(N.life) as Life[]) {
      const { area } = N.life[name];
      // Acabou de ficar limpa: o som novo se apresenta.
      if (before && cleared[area] && !before[area]) playLife(audio, name, N.welcomeSeconds);
    }
    before = cleared;
    audio.setAmbienceOpen(getCleanPercent(state) / 100);
    loops(audio, state, cleared);
    life(cleared, dtSeconds);
  };
}
