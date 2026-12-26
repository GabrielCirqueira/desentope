// As músicas: arquivo, volume, compasso e quando descansam.

/** O compasso das faixas novas, a 96 batidas por minuto. */
const COMPASSO_EM_SEGUNDOS = 2.5;

export interface Faixa {
  arquivo: string;
  volume: number;
  /** A faixa do final toca uma vez só. */
  ciclo: boolean;
  compassoEmSegundos: number;
}

const acompanhar = (
  nome: string,
  volume: number,
  ciclo = true,
  compassoEmSegundos = COMPASSO_EM_SEGUNDOS,
): Faixa => ({ arquivo: `audio/music/${nome}.ogg`, volume, ciclo, compassoEmSegundos });

export const FAIXAS = {
  // Jogando, a música é fundo: fica abaixo dos sons de limpar e de tirar.
  menu: acompanhar('menu', 0.5),
  calm: acompanhar('game-calm', 0.36),
  percussion: acompanhar('game-percussion', 0.36),
  full: acompanhar('game-full', 0.36),
  finale: acompanhar('finale', 0.6, false),
  // A feira e o parque têm a música deles.
  market: acompanhar('market', 0.36),
  park: acompanhar('park', 0.36),
  /** No coreto, a música da festa, baixa. */
  party: acompanhar('festa', 0.25, true, 2),
  /** A mesma, alta, na festa da cidade limpa. */
  festival: acompanhar('festa', 0.55, true, 2),
} as const;

export type NomeDaFaixa = keyof typeof FAIXAS;

export const MUSICA = {
  /** Com quantas áreas prontas entra cada faixa do jogo. */
  percussaoDeAreas: 3,
  cheioDeAreas: 6,
  esmaecimentoEmSegundos: 2,
  /** Trocando de região, atrás da cortina: sem esperar o compasso. */
  esmaecimentoDaRegiaoEmSegundos: 1,
  faixasDaRegiao: ['market', 'park'] as readonly string[],
  /** Depois deste tempo tocando, um descanso só com o som da praça. */
  segundosJogados: 240,
  descansoEmSegundos: 75,
  /** No fim e no começo da volta, a faixa some e volta neste tempo, para a emenda não estalar. */
  emendaEmSegundos: 0.008,
  /** Quanto a música abaixa num prêmio, por quanto tempo, e a volta. */
  volumeDaAbaixada: 0.3,
  abaixadaEmSegundos: 1.5,
  voltaDaAbaixadaEmSegundos: 1,
} as const;
