// A seta em volta da mira e o feixe de luz que levam até a missão marcada.

export const SETA_DA_MISSAO = {
  /** A menos disto a pessoa já está lá. */
  sumirEmMetros: 3,
  /** Quase de frente, a seta fica apagada para não tapar a vista. */
  deFrenteEmGraus: 12,
  /** Mais virado que isto, o lugar está atrás: a seta vai para a beira da tela. */
  atrasEmGraus: 75,
} as const;

export const FEIXE_DA_MISSAO = {
  raioEmMetros: 0.35,
  alturaEmMetros: 22,
  cor: 0x7fd0ff,
  opacidade: 0.16,
  /** Some de perto e chega à força inteira um pouco mais longe. */
  sumirEmMetros: 6,
  cheioEmMetros: 9,
} as const;
