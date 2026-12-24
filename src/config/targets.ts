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
  /** Abaixo da Força mínima da área, não sai nada. */
  respectsMinStrength: boolean;
}

/** As atividades que o resultado soma: os tipos de alvo e o varrer. */
export const ACTIVITY_IDS = ['loose', 'pile', 'big', 'dirt', 'drain', 'sweep'] as const;
export type ActivityId = (typeof ACTIVITY_IDS)[number];

export const TARGET_RULES: Record<TargetKind, TargetRules> = {
  loose: {
    resistanceFactor: 0,
    valueFactor: 1,
    weight: 1,
    usesBackpack: true,
    respectsMinStrength: false,
  },
  pile: {
    resistanceFactor: 1,
    valueFactor: 1,
    weight: 1,
    usesBackpack: true,
    respectsMinStrength: true,
  },
  big: {
    resistanceFactor: 3,
    valueFactor: 1.5,
    weight: 1,
    usesBackpack: false,
    respectsMinStrength: true,
  },
  dirt: {
    resistanceFactor: 0.5,
    valueFactor: 1.2,
    weight: 1,
    usesBackpack: false,
    respectsMinStrength: false,
  },
  drain: {
    resistanceFactor: 1.5,
    valueFactor: 1,
    weight: 1,
    usesBackpack: false,
    respectsMinStrength: true,
  },
};

/**
 * Solto e sujeira nunca travam. Abaixo da Força mínima da área, pagam como os das Folhas, e a
 * sujeira demora mais para sair. Com a Força, pagam o valor cheio.
 */
export const WEAK_PAY = {
  /** A área cujo valor vale para quem ainda não tem a Força. */
  payAsArea: 0,
  dirtSlowFactor: 3,
} as const;

/** Ralo: libera quando faltam até esta parte das peças da área (sem contar as dele). */
export const DRAIN = {
  openAtLeftShare: 0.1,
} as const;

/** Lavar: a sujeira encolhe até `minScale` enquanto se esfrega e some em `vanishSeconds`. */
export const WASH = {
  hoseReachMeters: 5,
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

/** No máximo um aviso de "fraco demais" por este tempo. */
export const TOO_WEAK_INTERVAL_SECONDS = 1;
