// Os números das missões: prêmio do capítulo e quando a vaga "perto de você" muda.

export const CAPITULO = {
  /** O prêmio é o que a pessoa ganharia neste tempo, no ritmo dela. */
  premioEmSegundos: 45,
  premioMinimoEmDinheiro: 25,
  /** O prêmio se divide pelos objetivos; o último paga no máximo esta parte. */
  maximoDoUltimo: 0.4,
} as const;

export const MISSOES = {
  /** A lista é refeita quando algo muda e, no mínimo, de tanto em tanto. */
  refazerEmSegundos: 1,
  /** "Perto de você": até onde procura e quanto a outra precisa ficar mais perto. */
  pertoEmMetros: 25,
  trocaDaPertoEmSegundos: 3,
  /** "Aqui": quanto tempo dentro da outra área até a linha falar dela. */
  trocaDaAreaEmSegundos: 3,
  /** Faltando isto ou menos da área, a história segue e o resto vira pendência. */
  pendenciaEmPorcentagem: 5,
  /** Na Pausa, a linha "falta pouco" só aparece com isto ou menos por limpar. */
  faltaPoucoEmPorcentagem: 15,
} as const;
