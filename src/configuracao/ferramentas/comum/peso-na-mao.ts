// Quanto cada ferramenta pesa na mão com a carga dela, e o que solta ao entregar.
export const PESO_NA_MAO = {
  /** O rastelo cheio: desce, afunda a ponta e balança a cada passo. */
  rastelo: { descidaEmMetros: 0.07, inclinacaoEmRadianos: 0.12, balancoEmMetros: 0.012 },
  /** O saco na mão: um puxão curto para baixo, que balança até parar. */
  saco: {
    descidaEmMetros: 0.075,
    giroEmRadianos: 0.22,
    ondasPorSegundo: 2.6,
    decaimentoEmSegundos: 0.22,
  },
  ondasDoPassoPorSegundo: 1.7,
  acompanhamentoPorSegundo: 9,
  /** Soltar o rastelo cheio estoura em folhas; abaixo desta parte da carga, não. */
  estouroDeFolhas: { cargaMinima: 0.4, particulas: 30 },
} as const;
