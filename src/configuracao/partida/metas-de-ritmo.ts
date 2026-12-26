// As metas de ritmo do robô (decisão D1, F41). Ver docs/referencia/jogo.md.
export const METAS_DO_RITMO = {
  /** A praça só limpando, na ordem comum. */
  pracaMinimaEmSegundos: 110 * 60,
  pracaMaximaEmSegundos: 140 * 60,
  /** A praça fazendo tudo: limpar, consertar e reabrir. */
  todaPracaMinimaEmSegundos: 125 * 60,
  todaPracaMaximaEmSegundos: 155 * 60,
  cidadeMinimaEmSegundos: 180 * 60,
  cidadeMaximaEmSegundos: 230 * 60,
  todaCidadeMinimaEmSegundos: 210 * 60,
  todaCidadeMaximaEmSegundos: 300 * 60,
  /** Começar pelo mais difícil não pode encurtar a praça abaixo disto. */
  minimoCaroEmSegundos: 100 * 60,
  /** A partida começa só com o Escovão: o primeiro dinheiro vem do lodo (era 30 s). */
  primeiraCompraMaximaEmSegundos: 60,
  esperaMaximaEmSegundos: 8 * 60,
  paradoMaximoEmSegundos: 8 * 60,
  /** Tempo trabalhando na sujeira, sem contar andar, trocar de ferramenta e vender. */
  parteDoTrabalhoMinimo: 0.6,
  parteDaVendaMaxima: 0.1,
  /** Sem trocar o que está fazendo. */
  sequenciaMaximaEmSegundos: 4 * 60,
} as const;

/** A ordem em que o robô do ritmo compra as ferramentas: a da barraca, da mais barata em diante. */
export const ORDEM_DA_FERRAMENTA_DO_ROBO = [
  'rake',
  'grabber',
  'shovel',
  'hook',
  'hose',
  'axe',
  'sledgehammer',
] as const;
