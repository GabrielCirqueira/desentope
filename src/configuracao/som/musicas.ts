/** 120 batidas por minuto. Todas as faixas usam o mesmo compasso. */
export const MUSIC_BAR_SECONDS = 2;

export interface Track {
  file: string;
  volume: number;
  /** A faixa do final toca uma vez só. */
  loop: boolean;
}

const track = (name: string, volume: number, loop = true, ext = 'wav'): Track => ({
  file: `audio/music/${name}.${ext}`,
  volume,
  loop,
});

export const TRACKS = {
  menu: track('menu', 0.5),
  calm: track('game-calm', 0.45),
  percussion: track('game-percussion', 0.45),
  full: track('game-full', 0.45),
  finale: track('finale', 0.6, false),
  // A feira e o parque têm a música deles (lote 10, `.ogg`, no mesmo compasso das outras).
  market: track('feira', 0.45, true, 'ogg'),
  park: track('parque', 0.45, true, 'ogg'),
  /** No coreto, a música da festa, baixa (F34). */
  party: track('festa', 0.25, true, 'ogg'),
  /** A mesma, alta, na festa da cidade limpa. */
  festival: track('festa', 0.55, true, 'ogg'),
} as const;

export type TrackName = keyof typeof TRACKS;

export const MUSIC = {
  /** Com quantas áreas prontas entra cada faixa do jogo (0 a 2, 3 a 5 e 6 a 8). */
  percussionFromAreas: 3,
  fullFromAreas: 6,
  fadeSeconds: 2,
  /** Trocando de região, atrás da cortina: sem esperar o compasso. */
  regionFadeSeconds: 1,
  regionTracks: ['market', 'park'] as readonly string[],
  /** Depois deste tempo tocando, um descanso só com o som da praça. */
  playSeconds: 240,
  restSeconds: 45,
  /** Quanto a música abaixa num prêmio, por quanto tempo, e a volta. */
  duckVolume: 0.3,
  duckSeconds: 1.5,
  duckReturnSeconds: 1,
} as const;
