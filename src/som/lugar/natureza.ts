// A praça começa abafada e quase vazia, e ganha um som a cada área limpa.

import { REVIVAL } from '#configuracao/lixo/area-quase-limpa';
import { AREA_CENTERS } from '#configuracao/lixo/espalhamento';
import { REPAIRS } from '#configuracao/reabertura/consertos';
import { NATURE as N, REGION_AMBIENCE } from '#configuracao/som/natureza';
import type { SoundName } from '#configuracao/som/sons';
import { isAreaCleared } from '#regras/lixo/areas/areas';
import type { GameState } from '#regras/partida/estado';
import { getCleanPercent } from '#regras/partida/progresso';
import type { AudioEngine } from '#som/motor/motor-de-som';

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
  const plaza = cleared[N.areas.concrete] ? near(state, REVIVAL.fountain.x, REVIVAL.fountain.z) : 0;
  const mended = REPAIRS.findIndex((item) => item.whole === 'fountain');
  const spot = REPAIRS[mended];
  const own = spot && state.revival.repaired[mended] ? near(state, spot.x, spot.z) : 0;
  hold('fountain', Math.max(plaza, own));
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

const LOOP_NAMES: readonly SoundName[] = [
  'wind',
  'city',
  'stillWater',
  'runningWater',
  'birdsong',
  'chatter',
  'fountain',
  'crickets',
  'marketAmbience',
  'parkAmbience',
];

/** Na feira e no parque só tocam os contínuos da região, mais fortes conforme ela é limpa. */
function regionLoops(audio: AudioEngine, state: GameState, share: number): void {
  const mixes: Partial<Record<SoundName, { from: number; to: number }>> =
    REGION_AMBIENCE[state.region as 'market' | 'park'];
  for (const name of LOOP_NAMES) {
    const range = mixes[name];
    const level = range ? mix(range.from, range.to, share) : 0;
    audio.sustain(name, level > 0, level);
  }
}

export function createNature(audio: AudioEngine) {
  const life = createLife(audio);
  let before: boolean[] | null = null;
  return (state: GameState, dtSeconds: number): void => {
    if (state.region !== 'plaza') {
      before = null;
      audio.setAmbienceOpen(1);
      regionLoops(
        audio,
        state,
        state.areas.filter((area) => area.done).length / state.areas.length,
      );
      return;
    }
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
