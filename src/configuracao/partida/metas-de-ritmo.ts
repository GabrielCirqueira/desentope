// As metas de ritmo do robô, baixadas pelo dono no lote 17: o lixo sai mais depressa. Ver docs/guias/mudar-precos-e-ritmo.md.
export const METAS_DO_RITMO = {
  /** A praça só limpando, na ordem comum. */
  pracaMinimaEmSegundos: 80 * 60,
  pracaMaximaEmSegundos: 110 * 60,
  /** A praça fazendo tudo: limpar, consertar e reabrir. */
  todaPracaMinimaEmSegundos: 85 * 60,
  todaPracaMaximaEmSegundos: 115 * 60,
  cidadeMinimaEmSegundos: 130 * 60,
  cidadeMaximaEmSegundos: 180 * 60,
  todaCidadeMinimaEmSegundos: 145 * 60,
  todaCidadeMaximaEmSegundos: 225 * 60,
  /** Começar pelo mais difícil não pode encurtar a praça abaixo disto. */
  minimoCaroEmSegundos: 70 * 60,
  /** A partida começa só com o Escovão: o primeiro dinheiro vem do lodo (era 30 s). */
  primeiraCompraMaximaEmSegundos: 60,
  esperaMaximaEmSegundos: 8 * 60,
  paradoMaximoEmSegundos: 8 * 60,
  /** Tempo trabalhando na sujeira, sem contar andar, trocar de ferramenta e vender. */
  parteDoTrabalhoMinimo: 0.6,
  parteDaVendaMaxima: 0.12,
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
