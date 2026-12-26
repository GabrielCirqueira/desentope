// Os números das missões: prêmio do capítulo e quando a vaga "perto de você" muda.

export const CAPITULO = {
  /** O prêmio é o que a pessoa ganharia neste tempo, no ritmo dela. */
  premioEmSegundos: 45,
  premioMinimoEmDinheiro: 25,
} as const;

export const MISSOES = {
  /** A lista é refeita quando algo muda e, no mínimo, de tanto em tanto. */
  refazerEmSegundos: 1,
  /** "Perto de você": até onde procura e quanto a outra precisa ficar mais perto. */
  pertoEmMetros: 25,
  trocaDaPertoEmSegundos: 3,
  /** Na Pausa, a linha "falta pouco" só aparece com isto ou menos por limpar. */
  faltaPoucoEmPorcentagem: 15,
} as const;
