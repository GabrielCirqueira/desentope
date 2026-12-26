// Os dois jeitos de iluminar que a pessoa escolhe em Opções > Imagem.
export const ESTILOS_DE_LUZ = ['realistic', 'cartoon'] as const;
export type EstiloDeLuz = (typeof ESTILOS_DE_LUZ)[number];

/** O texto das opções salvas vira um estilo conhecido. */
export const pegarEstiloDeLuz = (escolhido: string): EstiloDeLuz =>
  ESTILOS_DE_LUZ.find((estilo) => estilo === escolhido) ?? 'realistic';

export interface AjusteDoEstilo {
  /** 1: luz em faixas, sem relevo e quase sem brilho. 0: a luz de cada nível. */
  emFaixas: 0 | 1;
  /** Multiplicam o sol e a luz geral do momento: a hora do dia continua valendo. */
  sol: number;
  corDoSol: number;
  ceu: number;
  corDoCeu: number;
  corDoTerreno: number;
}

export const AJUSTES_DO_ESTILO: Record<EstiloDeLuz, AjusteDoEstilo> = {
  // Tudo neutro: é a luz já acertada em luz-realista.ts e, no Leve, em visual-do-ceu-e-da-luz.ts.
  realistic: {
    emFaixas: 0,
    sol: 1,
    corDoSol: 0xffffff,
    ceu: 1,
    corDoCeu: 0xffffff,
    corDoTerreno: 0xffffff,
  },
  cartoon: {
    emFaixas: 1,
    sol: 1.5,
    corDoSol: 0xfff6dc,
    ceu: 1.18,
    corDoCeu: 0xf2f6ff,
    corDoTerreno: 0xffe9dc,
  },
};

/** A luz em faixas, no sombreador. */
export const CARTOON = {
  /** Quanto da cor viva sobra: 1 é a da paleta. */
  vivacidade: 1.32,
  /** Onde cada faixa começa (de frente para o sol é 1) e quanta luz ela soma. */
  faixas: [
    { comeco: 0.02, luz: 0.3 },
    { comeco: 0.3, luz: 0.34 },
    { comeco: 0.66, luz: 0.24 },
  ],
  /** Quanto sobra do brilho do material. */
  brilho: 0.12,
  /** Quanto da textura do Ultra ainda aparece. */
  textura: 0.45,
} as const;
