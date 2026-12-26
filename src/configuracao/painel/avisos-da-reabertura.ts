// Avisos de conserto e de loja, e o cartão do pedido.
export const PAINEL_DA_REABERTURA = {
  /** Cada aviso de loja, aluguel ou prêmio fica este tempo. */
  avisoEmSegundos: 3,
  avisosMostrados: 3,
  /** A caixinha de um conserto é esta parte do preço, como em `REPAIR.refundShare`. */
  /** O cartão do pedido some de vez este tempo depois de cumprido. */
  cartaoProntoEmSegundos: 2,
} as const;
