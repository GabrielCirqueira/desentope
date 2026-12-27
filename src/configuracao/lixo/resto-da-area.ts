// Mostrar a sujeira que falta numa área quase limpa: quando começa, a seta e o contorno.

export const RESTO = {
  /** A partir desta porcentagem, a seta e o contorno levam ao resto mais perto. */
  mostrarEmPorcentagem: 95,
  /** Com tantas coisas ou menos na região inteira, cada uma brilha de longe e ganha nome. */
  quantidadeDeUltimos: 3,
  /** Metros a mais na conta do ralo, para ele vir depois de tudo. */
  raloPorUltimo: 1000,
  /** O resto é procurado de novo de tanto em tanto. */
  procurarEmSegundos: 0.25,
  /** Só troca de alvo quando o outro está este tanto mais perto. */
  vantagemParaTrocarEmMetros: 2,
  /** A luz das últimas coisas, que atravessa os objetos e apaga de perto. */
  coluna: { raioEmMetros: 0.22, alturaEmMetros: 9, opacidade: 0.22, apagaEmMetros: 3 },
  contorno: {
    cor: 0xfff6c8,
    larguraEmMetros: 0.07,
    folgaEmMetros: 0.15,
    elevacaoEmMetros: 0.05,
    /** O raio do contorno em volta da lama, que não tem tamanho certo. */
    raioDaLamaEmMetros: 0.8,
    opacidade: { minima: 0.35, maxima: 0.9 },
    pulsosPorSegundo: 0.6,
  },
} as const;
