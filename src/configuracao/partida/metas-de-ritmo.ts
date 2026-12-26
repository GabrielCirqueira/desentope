// As metas de ritmo do robô (decisão D1, F41). Ver docs/referencia/jogo.md.
export const BALANCE_GOALS = {
  /** A praça só limpando, na ordem comum. */
  plazaMinSeconds: 110 * 60,
  plazaMaxSeconds: 140 * 60,
  /** A praça fazendo tudo: limpar, consertar e reabrir. */
  plazaAllMinSeconds: 125 * 60,
  plazaAllMaxSeconds: 155 * 60,
  cityMinSeconds: 180 * 60,
  cityMaxSeconds: 230 * 60,
  cityAllMinSeconds: 210 * 60,
  cityAllMaxSeconds: 300 * 60,
  /** Começar pelo mais difícil não pode encurtar a praça abaixo disto. */
  expensiveMinSeconds: 100 * 60,
  /** A partida começa só com o Escovão: o primeiro dinheiro vem do lodo (era 30 s). */
  maxFirstPurchaseSeconds: 60,
  maxWaitSeconds: 8 * 60,
  maxDullSeconds: 8 * 60,
  /** Tempo trabalhando na sujeira, sem contar andar, trocar de ferramenta e vender. */
  minWorkShare: 0.6,
  maxSellShare: 0.1,
  /** Sem trocar o que está fazendo. */
  maxStreakSeconds: 4 * 60,
} as const;

/** A ordem em que o robô do ritmo compra as ferramentas: a da barraca, da mais barata em diante. */
export const BOT_TOOL_ORDER = [
  'rake',
  'grabber',
  'shovel',
  'hook',
  'hose',
  'axe',
  'sledgehammer',
] as const;
