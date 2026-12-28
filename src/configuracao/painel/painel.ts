// Números das informações na tela.
export const PAINEL = {
  /** A seta só aparece com a mochila cheia há este tempo. */
  atrasoDaSetaEmSegundos: 5,
  /** O contador alcança o valor novo em cerca deste tempo. */
  contadorEmSegundos: 0.1,
  /** Queda deste tamanho de uma vez aparece ao lado do contador. */
  pontosDaQuedaDoGrande: 400,
  quedaEmSegundos: 0.8,
  /** Ao entrar em outra área, a barra espera isto antes de trocar, para não piscar na divisa. */
  trocaDaAreaEmSegundos: 0.5,
  /** A seta da caçamba só aparece se ela está mais de tantos graus fora da frente da pessoa. */
  setaForaDaTelaEmGraus: 40,
  /** O "+$" fica ao lado do dinheiro este tempo. */
  /** O "+$" do Escovão fica isto depois do último dinheiro. */
  ganhoDoChaoEmSegundos: 0.9,
  /** O número do chão soma e muda de tanto em tanto. */
  somaDoChaoEmSegundos: 1,
  ganhoEmSegundos: 1,
  /** O total da venda, acima da mira. */
  vendaEmSegundos: 1.8,
  vendaCheiaEmSegundos: 2.6,
  /** O objetivo pronto fica riscado no cartão das missões por este tempo. */
  riscadoEmSegundos: 5,
  /** Quanto o motivo de a ferramenta não tirar nada fica depois de soltar o botão. */
  recusaEmSegundos: 0.9,
  /** Abaixo disto o dinheiro aparece inteiro: abreviado, parece parado. */
  dinheiroAbreviadoDesde: 100_000_000,
  /** Com a caçamba além deste ângulo (quase atrás), a seta não troca de lado. */
  setaAtrasEmGraus: 150,
  /** O texto de ação só entra depois deste tempo no mesmo alvo. */
  atrasoDaAcaoEmSegundos: 0.1,
  /** Cada faixa fica este tempo; com mais de duas na fila, o tempo curto. */
  faixaEmSegundos: 2.5,
  pressaDaFaixaEmSegundos: 1.5,
  /** As do fim de capítulo têm mais para ler. */
  faixaDoCapituloEmSegundos: 4,
  /** Raros e conquistas à vista ao mesmo tempo, e por quanto. */
  achadosMostrados: 2,
  segundosParaAchar: 4,
  /** A dica de jogo pesado. */
  dicaLentaEmSegundos: 6,
  /** Toda dica sai sozinha depois deste tempo e só volta passado o descanso. */
  dicaNaTelaEmSegundos: 8,
  dicaDescansaEmSegundos: 300,
} as const;

/** A barraca. */
export const LOJA = {
  /** Comprou ferramenta nova: a loja fecha depois deste tempo, para a pessoa experimentar. */
  msParaFecharDepoisComprar: 800,
} as const;
