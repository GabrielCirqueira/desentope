// Como cada ferramenta se mexe na mão.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { IdDaFerramenta } from '#configuracao/ferramentas/comum/ferramentas';

/** O que se vê na mão: as ferramentas do jogo e a vassoura, que só aparece ao esfregar. */
export type IdDoDesenhoDaFerramenta =
  IdDaFerramenta | 'broom' | 'grabber' | 'rake' | 'blower' | 'axe' | 'sledgehammer' | 'crowbar';

/** Posição, tempos e força do movimento de cada ferramenta. */
export interface SensacaoDaFerramenta {
  model: NomeDoModelo;
  /** Posição em relação aos olhos: direita, cima, frente negativa. */
  position: readonly [number, number, number];
  giro: readonly [number, number, number];
  escala: number;
  /** Giro em volta do cabo: aponta para o alvo o lado que bate. */
  rolagemEmRadianos?: number;
  pull: {
    segundos: number;
    alcanceEmMetros: number;
    mergulhoEmMetros: number;
    inclinacaoEmRadianos: number;
  };
  /** Com o botão segurado a ferramenta vai para esta posição, neste tempo. */
  segurada?: {
    position: readonly [number, number, number];
    giro: readonly [number, number, number];
    segundos: number;
  };
  /** Só esta parte do modelo aparece em primeira pessoa. */
  parte?: string;
  /** Efeito que dura enquanto o botão está segurado. */
  continuo?: {
    tipo: 'water' | 'air';
    /** Onde o bocal aparece, em relação aos olhos. */
    boca: readonly [number, number, number];
    vibracaoEmMetros: number;
  };
}

const MAO: SensacaoDaFerramenta = {
  model: 'hand',
  position: [0.24, -0.24, -0.55],
  giro: [0.25, 0.3, 0],
  escala: 1,
  pull: { segundos: 0.2, alcanceEmMetros: 0.14, mergulhoEmMetros: 0.04, inclinacaoEmRadianos: 0 },
};
const PA: SensacaoDaFerramenta = {
  model: 'shovel',
  // A origem é a lâmina: ela vai longe, e o cabo vem na direção da pessoa.
  position: [0.294, -0.16, -1.162],
  giro: [1.564, 0.003, 0.003],
  escala: 0.95,
  // Enfia, abaixa e levanta a carga.
  pull: {
    segundos: 0.34,
    alcanceEmMetros: 0.16,
    mergulhoEmMetros: 0.1,
    inclinacaoEmRadianos: 0.28,
  },
};
const GANCHO: SensacaoDaFerramenta = {
  model: 'hook',
  position: [0.309, -0.168, -1.221],
  giro: [1.554, 0.021, 0.022],
  escala: 0.95,
  // Crava na frente e puxa para trás.
  pull: {
    segundos: 0.45,
    alcanceEmMetros: 0.32,
    mergulhoEmMetros: 0.08,
    inclinacaoEmRadianos: 0.22,
  },
};

const MACHADO: SensacaoDaFerramenta = {
  model: 'axe',
  position: [0.244, -0.133, -0.965],
  giro: [1.604, -0.09, -0.087],
  escala: 0.95,
  // No modelo o fio aponta para a direita; aqui ele desce, um pouco virado para o centro da tela.
  rolagemEmRadianos: -1.95,
  // Levanta e racha o que está na frente.
  pull: { segundos: 0.6, alcanceEmMetros: 0.3, mergulhoEmMetros: 0.14, inclinacaoEmRadianos: 0.5 },
};
const MARRETA: SensacaoDaFerramenta = {
  model: 'sledgehammer',
  position: [0.246, -0.133, -0.971],
  giro: [1.603, -0.086, -0.083],
  escala: 0.95,
  // No modelo as faces ficam de lado; aqui a que bate olha para baixo.
  rolagemEmRadianos: -1.95,
  // Mais lenta e mais pesada que o machado.
  pull: {
    segundos: 0.85,
    alcanceEmMetros: 0.34,
    mergulhoEmMetros: 0.18,
    inclinacaoEmRadianos: 0.6,
  },
};
const PE_DE_CABRA: SensacaoDaFerramenta = {
  model: 'crowbar',
  position: [0.253, -0.138, -1.002],
  giro: [1.596, -0.067, -0.065],
  escala: 0.95,
  // Enfia a ponta e faz força para o lado, sem parar enquanto o E está segurado.
  pull: { segundos: 0.5, alcanceEmMetros: 0.18, mergulhoEmMetros: 0.04, inclinacaoEmRadianos: 0.3 },
};

const MANGUEIRA: SensacaoDaFerramenta = {
  model: 'hose',
  // A origem é o bico: ele vai longe e a mangueira vem na direção da pessoa.
  position: [0.238, -0.129, -0.941],
  giro: [1.609, -0.107, -0.103],
  escala: 0.95,
  pull: { segundos: 0.2, alcanceEmMetros: 0.05, mergulhoEmMetros: 0, inclinacaoEmRadianos: -0.08 },
  continuo: { tipo: 'water', boca: [0.4, -0.23, -1.05], vibracaoEmMetros: 0.006 },
};
const VASSOURA: SensacaoDaFerramenta = {
  model: 'broom',
  // A origem são as cerdas: elas vão longe e o cabo vem na direção da pessoa.
  position: [0.3, -0.42, -1.15],
  giro: [1.25, 0.2, 0],
  escala: 0.9,
  // Vai e volta, esfregando.
  pull: { segundos: 0.3, alcanceEmMetros: 0.2, mergulhoEmMetros: 0.03, inclinacaoEmRadianos: 0.12 },
};
const PEGADOR: SensacaoDaFerramenta = {
  model: 'grabber',
  position: [0.297, -0.161, -1.174],
  giro: [1.562, 0.007, 0.007],
  escala: 0.95,
  // Estica o braço e fecha a garra.
  pull: {
    segundos: 0.25,
    alcanceEmMetros: 0.2,
    mergulhoEmMetros: 0.04,
    inclinacaoEmRadianos: 0.12,
  },
};
const RASTELO: SensacaoDaFerramenta = {
  model: 'rake',
  position: [0.335, -0.182, -1.326],
  giro: [1.538, 0.047, 0.048],
  escala: 0.95,
  // Puxa para trás, juntando.
  pull: { segundos: 0.3, alcanceEmMetros: 0.22, mergulhoEmMetros: 0.05, inclinacaoEmRadianos: 0.1 },
  // Juntando, os dentes ficam no chão.
  segurada: { position: [0.209, -0.314, -1.316], giro: [1.422, -0.049, -0.057], segundos: 0.12 },
};
const SOPRADOR: SensacaoDaFerramenta = {
  model: 'leaf-blower',
  position: [0.3, -0.45, -1.0],
  giro: [1.35, 0.22, 0],
  escala: 0.9,
  pull: { segundos: 0.2, alcanceEmMetros: 0.03, mergulhoEmMetros: 0, inclinacaoEmRadianos: -0.05 },
  continuo: { tipo: 'air', boca: [0.36, -0.5, -1.25], vibracaoEmMetros: 0.008 },
};
const SUCCAO: SensacaoDaFerramenta = {
  model: 'suction',
  // O motor fica nas costas: na tela só aparece o bocal.
  parte: 'nozzle',
  position: [0.34, -0.4, -1.15],
  giro: [1.3, 0.22, 0],
  escala: 0.62,
  pull: {
    segundos: 0.25,
    alcanceEmMetros: 0.09,
    mergulhoEmMetros: 0.02,
    inclinacaoEmRadianos: 0.1,
  },
  continuo: { tipo: 'air', boca: [0.42, -0.5, -1.15], vibracaoEmMetros: 0.01 },
};

export const SENSACAO_DA_FERRAMENTA: Record<IdDoDesenhoDaFerramenta, SensacaoDaFerramenta> = {
  broom: VASSOURA,
  grabber: PEGADOR,
  rake: RASTELO,
  blower: SOPRADOR,
  hand: MAO,
  shovel: PA,
  hook: GANCHO,
  hose: MANGUEIRA,
  suction: SUCCAO,
  axe: MACHADO,
  sledgehammer: MARRETA,
  crowbar: PE_DE_CABRA,
};

export const JATO = {
  raioEmMetros: 0.07,
  /** Do nível 5 em diante o jato abre em leque: a boca fica desta altura e a ponta, da largura do risco. */
  alturaDoLequeEmMetros: 0.06,
  gotasEmSegundos: 0.08,
  /** Onde bate, a água abre em leque e a sujeira escorre. */
  batida: { pontos: 7, raioEmMetros: 0.28, porPonto: 1, escorrido: 3 },
  escorrido: {
    cor: 0x4a3520,
    forma: [0.5, 1.8, 0.5],
    escalaDaGravidade: 0.7,
    cambalhotaEmRadianosPorSegundo: 0,
  },
  emVoltaPingos: 8,
  porQueda: 2,
  gotas: {
    cor: 0xcdeaf5,
    forma: [0.6, 0.9, 0.6],
    escalaDaGravidade: 1.2,
    cambalhotaEmRadianosPorSegundo: 0,
  },
} as const;

export const CORRENTE = {
  pecas: 20,
  segundos: 0.45,
  voltas: 2,
  raioEmMetros: 0.45,
  pecaEmMetros: 0.11,
} as const;

export const DESENHO_DA_FERRAMENTA = {
  fovDegrees: 55,
  /** A mão e as ferramentas ocupam 62% do tamanho de antes. */
  fatorDoTamanho: 0.62,
  /** Troca: na primeira metade a antiga desce, na segunda a nova sobe. */
  trocaEmSegundos: 0.25,
  quedaDaTrocaEmMetros: 0.7,
  /** Com Velocidade alta, o movimento encurta para caber entre duas puxadas. */
  parteDaPuxadaMaxima: 0.85,
} as const;
