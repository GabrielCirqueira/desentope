// Números das informações na tela.
export const HUD = {
  /** A seta só aparece com a mochila cheia há este tempo. */
  arrowDelaySeconds: 5,
  /** O contador alcança o valor novo em cerca deste tempo. */
  counterSeconds: 0.1,
  /** Queda deste tamanho de uma vez aparece ao lado do contador. */
  bigDropPoints: 400,
  dropSeconds: 0.8,
  /** Ao entrar em outra área, a barra espera isto antes de trocar, para não piscar na divisa. */
  areaSwitchSeconds: 0.5,
  /** A seta da caçamba só aparece se ela está mais de tantos graus fora da frente da pessoa. */
  arrowOffscreenDegrees: 40,
  /** O "+$" fica ao lado do dinheiro este tempo. */
  gainSeconds: 1,
  /** O total da venda, acima da mira. */
  saleSeconds: 1.8,
  /** Com a caçamba além deste ângulo (quase atrás), a seta não troca de lado. */
  arrowBehindDegrees: 150,
  /** O texto de ação só entra depois deste tempo no mesmo alvo. */
  actionDelaySeconds: 0.1,
  /** Cada faixa fica este tempo; com mais de duas na fila, o tempo curto. */
  bannerSeconds: 2.5,
  bannerRushSeconds: 1.5,
  /** Raros e conquistas à vista ao mesmo tempo, e por quanto. */
  findsShown: 2,
  findSeconds: 4,
  /** A dica de jogo pesado. */
  slowHintSeconds: 6,
} as const;

/** A barraca (tópico 146). */
export const SHOP = {
  /** Comprou ferramenta nova: a loja fecha depois deste tempo, para a pessoa experimentar. */
  closeAfterBuyMs: 800,
} as const;
