// O que muda de um tipo de alvo para outro. Os números da área (resistência, valor da peça)
// valem para o monte; cada tipo os multiplica. Ver docs/funcionalidades/areas-e-lixo.md.
export type TipoDoAlvo = 'loose' | 'pile' | 'big' | 'dirt' | 'drain';

export interface RegrasDoAlvo {
  /** Quanto da resistência da área cada peça pede. Zero: sai com um clique, sem dano. */
  fatorDaResistencia: number;
  /** Quanto do valor da peça da área ela paga. */
  fatorDoValor: number;
  /** Quanto cada peça pesa na conta das peças da área. */
  peso: number;
  /** Vai para a mochila e só paga na caçamba. Os outros pagam na hora. */
  mochilaDosUsos: boolean;
}

/** As atividades que o resultado soma; `dirt` é o tempo limpando o chão. */
export const IDS_DA_ATIVIDADE = ['loose', 'pile', 'big', 'dirt', 'drain'] as const;
export type IdDaAtividade = (typeof IDS_DA_ATIVIDADE)[number];

export const REGRAS_DO_ALVO: Record<TipoDoAlvo, RegrasDoAlvo> = {
  loose: {
    fatorDaResistencia: 0,
    fatorDoValor: 1,
    peso: 1,
    mochilaDosUsos: true,
  },
  pile: {
    // Baixa porque o monte cai em 4 levas, e a última se cata passando por cima.
    fatorDaResistencia: 0.092,
    fatorDoValor: 1,
    peso: 1,
    mochilaDosUsos: true,
  },
  big: {
    fatorDaResistencia: 0.204,
    fatorDoValor: 1.5,
    peso: 1,
    mochilaDosUsos: false,
  },
  dirt: {
    fatorDaResistencia: 0.5,
    fatorDoValor: 1.2,
    peso: 1,
    mochilaDosUsos: false,
  },
  drain: {
    // O ralo abre pelo tempo, não pela força: ver `RALO`.
    fatorDaResistencia: 0,
    fatorDoValor: 1,
    peso: 1,
    mochilaDosUsos: false,
  },
};

/** Ralo: libera quando faltam até esta parte das peças da área (sem contar as dele). */
export const RALO = {
  abreComParteRestante: 0.1,
  /** Qualquer ralo abre em três trancos, seja qual for a força: 3 segundos segurando. */
  trancos: 3,
  trancoEmSegundos: 1,
} as const;

/** Lavar: a sujeira encolhe até `escalaMinima` enquanto se esfrega e some em `sumicoEmSegundos`. */
export const LAVAGEM = {
  escalaMinima: 0.3,
  sumicoEmSegundos: 0.3,
  /** Com a mangueira, nenhuma mancha leva mais que isto, seja qual for a força da pessoa. */
  mangueiraEmSegundos: 1.2,
  /** O Escovão também tira, tantas vezes mais devagar. */
  demoraDoEscovao: 3,
} as const;

/** O monte desaba em levas; no último quarto as peças ficam soltas no chão. */
export const MONTE = {
  quedas: 4,
  parteDoSolto: 0.25,
  /** O monte desabado é recolhido até esta distância a mais do centro. */
  raioDoSoltoEmMetros: 0.6,
} as const;

/** O que alguns objetos grandes fazem ao soltar. */
export const EFEITOS_DO_GRANDE = {
  /** A caixa-d'água derrama e lava este raio em volta. */
  lavagemDaCaixaDaguaEmMetros: 3,
  /** A piscininha derrama menos. */
  lavagemDaPiscinaInfantilEmMetros: 2,
  /** Quem tinha dinheiro dentro: ao arrancar, cai este tanto, em dólares. */
  moedasEmDinheiro: {
    'vending-machine': 60,
    arcade: 90,
    'pool-table': 120,
    piano: 150,
    rowboat: 100,
  } as Record<string, number>,
} as const;
