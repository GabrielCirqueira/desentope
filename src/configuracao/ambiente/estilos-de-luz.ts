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
  /** Quanto a luz do céu perde do azul, sem perder força: 0 tinge tudo da cor do céu, 1 é creme. */
  ceuNeutro: number;
}

/** Para onde a luz do céu vai quando perde o azul. */
export const COR_DO_CEU_NEUTRO = 0xfff1de;

export const AJUSTES_DO_ESTILO: Record<EstiloDeLuz, AjusteDoEstilo> = {
  // Sol quente e sombra clara, sem o azul do céu lavando a cor das paredes.
  realistic: {
    emFaixas: 0,
    sol: 1.2,
    corDoSol: 0xfff0d6,
    ceu: 0.95,
    corDoCeu: 0xffffff,
    corDoTerreno: 0xfff0e0,
    ceuNeutro: 0.72,
  },
  cartoon: {
    emFaixas: 1,
    sol: 1.5,
    corDoSol: 0xfff6dc,
    ceu: 1.18,
    corDoCeu: 0xf2f6ff,
    corDoTerreno: 0xffe9dc,
    ceuNeutro: 0,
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
