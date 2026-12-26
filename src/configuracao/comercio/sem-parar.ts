// "Sem parar" (lote 8, tópico 156): limpar lodo sem intervalo faz o dinheiro render mais.
export const SEQUENCIA = {
  /** Intervalo maior que isto sem tirar lodo zera o multiplicador. */
  vaoEmSegundos: 1.2,
  /** O multiplicador sobe um degrau a cada tanto de limpeza contínua. */
  segundosPorPasso: 2,
  tamanhoDoPasso: 0.1,
  multiplicadorMaximo: 1.5,
} as const;
