/** 120 batidas por minuto. Todas as faixas usam o mesmo compasso. */
export const BARRA_DA_MUSICA_EM_SEGUNDOS = 2;

export interface Faixa {
  arquivo: string;
  volume: number;
  /** A faixa do final toca uma vez só. */
  ciclo: boolean;
}

const acompanhar = (nome: string, volume: number, ciclo = true, extensao = 'wav'): Faixa => ({
  arquivo: `audio/music/${nome}.${extensao}`,
  volume,
  ciclo,
});

export const FAIXAS = {
  menu: acompanhar('menu', 0.5),
  calm: acompanhar('game-calm', 0.45),
  percussion: acompanhar('game-percussion', 0.45),
  full: acompanhar('game-full', 0.45),
  finale: acompanhar('finale', 0.6, false),
  // A feira e o parque têm a música deles (lote 10, `.ogg`, no mesmo compasso das outras).
  market: acompanhar('feira', 0.45, true, 'ogg'),
  park: acompanhar('parque', 0.45, true, 'ogg'),
  /** No coreto, a música da festa, baixa (F34). */
  party: acompanhar('festa', 0.25, true, 'ogg'),
  /** A mesma, alta, na festa da cidade limpa. */
  festival: acompanhar('festa', 0.55, true, 'ogg'),
} as const;

export type NomeDaFaixa = keyof typeof FAIXAS;

export const MUSICA = {
  /** Com quantas áreas prontas entra cada faixa do jogo (0 a 2, 3 a 5 e 6 a 8). */
  percussaoDeAreas: 3,
  cheioDeAreas: 6,
  esmaecimentoEmSegundos: 2,
  /** Trocando de região, atrás da cortina: sem esperar o compasso. */
  esmaecimentoDaRegiaoEmSegundos: 1,
  faixasDaRegiao: ['market', 'park'] as readonly string[],
  /** Depois deste tempo tocando, um descanso só com o som da praça. */
  segundosJogados: 240,
  descansoEmSegundos: 45,
  /** Quanto a música abaixa num prêmio, por quanto tempo, e a volta. */
  volumeDaAbaixada: 0.3,
  abaixadaEmSegundos: 1.5,
  voltaDaAbaixadaEmSegundos: 1,
} as const;
