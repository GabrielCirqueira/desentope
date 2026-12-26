// O que muda no uso do pegador nos níveis 5, 10, 15 e 20.

export const NIVEIS_DO_PEGADOR = {
  /** A abertura, para cada lado, em que o solto conta como sob a mira. */
  miraEmGraus: 14,
  /** Também recolhe o que está atrás da pessoa. */
  atrasEm: 15,
  atrasEmMetros: 2,
  /** Mirar um monte de garrafas já o esvazia, sem segurar. */
  vazioEm: 20,
  vazioPorSegundo: 8,
} as const;
