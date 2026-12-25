// O que muda de um tipo de alvo para outro. Os números da área (resistência, valor da peça)
// valem para o monte; cada tipo os multiplica. Ver a tabela em docs/jogo.md.
export type TargetKind = 'loose' | 'pile' | 'big' | 'dirt' | 'drain';

export interface TargetRules {
  /** Quanto da resistência da área cada peça pede. Zero: sai com um clique, sem dano. */
  resistanceFactor: number;
  /** Quanto do valor da peça da área ela paga. */
  valueFactor: number;
  /** Quanto cada peça pesa na conta das peças da área. */
  weight: number;
  /** Vai para a mochila e só paga na caçamba. Os outros pagam na hora. */
  usesBackpack: boolean;
}

/** As atividades que o resultado soma; `dirt` é o tempo limpando o chão. */
export const ACTIVITY_IDS = ['loose', 'pile', 'big', 'dirt', 'drain'] as const;
export type ActivityId = (typeof ACTIVITY_IDS)[number];

export const TARGET_RULES: Record<TargetKind, TargetRules> = {
  loose: {
    resistanceFactor: 0,
    valueFactor: 1,
    weight: 1,
    usesBackpack: true,
  },
  pile: {
    // Baixa porque o monte cai em 4 levas, e a última se cata passando por cima.
    resistanceFactor: 0.092,
    valueFactor: 1,
    weight: 1,
    usesBackpack: true,
  },
  big: {
    resistanceFactor: 0.204,
    valueFactor: 1.5,
    weight: 1,
    usesBackpack: false,
  },
  dirt: {
    resistanceFactor: 0.5,
    valueFactor: 1.2,
    weight: 1,
    usesBackpack: false,
  },
  drain: {
    resistanceFactor: 0.312,
    valueFactor: 1,
    weight: 1,
    usesBackpack: false,
  },
};

/** Ralo: libera quando faltam até esta parte das peças da área (sem contar as dele). */
export const DRAIN = {
  openAtLeftShare: 0.1,
} as const;

/** Lavar: a sujeira encolhe até `minScale` enquanto se esfrega e some em `vanishSeconds`. */
export const WASH = {
  minScale: 0.3,
  vanishSeconds: 0.3,
} as const;

/** Objeto grande: o progresso é o dano acumulado; soltar o botão faz ele recuar. */
export const BIG = {
  /** Parte do total que se perde por segundo sem segurar. */
  recoilPerSecond: 0.15,
  /** O recuo para no último terço completo: quem para não perde tudo. */
  stages: 3,
} as const;

/** O monte desaba em levas; no último quarto as peças ficam soltas no chão. */
export const PILE = {
  falls: 4,
  looseShare: 0.25,
  /** O monte desabado é recolhido até esta distância a mais do centro. */
  looseRadiusMeters: 0.6,
} as const;

/** O que alguns objetos grandes fazem ao soltar (lote 10, tópico 189). */
export const BIG_EFFECTS = {
  /** A caixa-d'água derrama e lava este raio em volta. */
  waterTankWashMeters: 3,
  /** A piscininha derrama menos. */
  kiddiePoolWashMeters: 2,
  /** Quem tinha dinheiro dentro: ao arrancar, cai este tanto, em dólares (tópico 189). */
  coinsDollars: {
    'vending-machine': 60,
    arcade: 90,
    'pool-table': 120,
    piano: 150,
    rowboat: 100,
  } as Record<string, number>,
} as const;
