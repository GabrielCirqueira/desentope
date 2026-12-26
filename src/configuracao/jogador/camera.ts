// Números da câmera: campo de visão, menu e abertura.
export const CAMERA = {
  fovDegrees: 75,
  pertoEmMetros: 0.05,
  longeEmMetros: 300,
  alturaDoOlhoEmMetros: 1.6,
} as const;

/** Giro lento em volta da praça, no menu. */
export const ORBITA_DO_MENU = {
  /** O centro da parte baixa da praça (o bueiro grande). */
  zDoCentro: -4,
  raioEmMetros: 46,
  alturaEmMetros: 24,
  alturaDoAlvoEmMetros: 0,
  radianosPorSegundo: 0.05,
} as const;

/** Câmeras fixas de conferência, só em desenvolvimento: `?camera=mid`. */
export const DESENHOS_DA_DEPURACAO = {
  start: { fovDegrees: 75, position: [0, 2.2, 21], alvo: [0, 0.6, -4] },
  mid: { fovDegrees: 45, position: [-22, 42, 62], alvo: [0, 0, 2] },
  end: { fovDegrees: 50, position: [64, 34, 26], alvo: [0, 0, -4] },
  top: { fovDegrees: 40, position: [0, 92, 6], alvo: [0, 0, -2] },
} as const;

/** O voo do começo da partida: do alto e depois a descida até os olhos. */
export const ABERTURA = {
  altoEmSegundos: 4,
  totalEmSegundos: 6,
  from: [14, 52, 46],
  to: [-4, 46, 40],
  alvo: [0, 0, -4],
} as const;
