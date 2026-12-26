// O brilho no cabo da ferramenta recém-comprada, no primeiro uso.
export const BRILHO_DA_COMPRA = {
  /** Quanto tempo depois da compra o primeiro uso ainda brilha. */
  janelaEmSegundos: 10,
  duracaoEmSegundos: 0.9,
  cor: 0xffd65c,
  opacidade: 0.75,
  /** Uma luva de luz em volta do cabo: a grossura em relação a ele, e o comprimento. */
  fatorDoRaio: 1.7,
  comprimentoEmMetros: 0.3,
  /** Corre pelo cabo este tanto para cada lado. */
  corridaEmMetros: 0.16,
} as const;
