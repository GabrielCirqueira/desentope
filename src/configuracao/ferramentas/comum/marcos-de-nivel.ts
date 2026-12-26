// Como se escreve um valor que muda com o nível, e o anel no cabo que mostra esse nível.

/** Um valor por marco: vale o do último marco que o nível já passou. */
export type PorNivel = readonly (readonly [level: number, value: number])[];

/** O anel no cabo diz o nível de longe. `celula` é o quadradinho da cor em `art/geradores/comum/palette.json`. */
export const ANEIS_DO_NIVEL = {
  marcas: [
    { nivel: 5, celula: 22 },
    { nivel: 10, celula: 16 },
    { nivel: 15, celula: 19 },
    { nivel: 20, celula: 14 },
  ],
  colunasDaPaleta: 16,
  /** Em que altura do modelo, em metros da base. */
  alturaEmMetros: {
    rake: 0.62,
    grabber: 0.55,
    shovel: 0.55,
    hook: 0.62,
    hose: 0.62,
    axe: 0.42,
    sledgehammer: 0.42,
  } as Partial<Record<string, number>>,
  /** Na máquina do Escovão, no guidão. Ela aparece achatada: por isso o anel é grosso. */
  barraDaMaquina: { center: [0, 1.05, 0.6], raioEmMetros: 0.07, comprimentoEmMetros: 0.2 },
  /** Mais largo que o cabo, e a grossura da cinta. */
  fatorDoRaio: 1.5,
  raioMinimoEmMetros: 0.024,
  faixaEmMetros: 0.08,
  lados: 14,
} as const;
