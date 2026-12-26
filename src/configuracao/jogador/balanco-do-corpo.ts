// Câmera e mão de quem anda (tópico 69). Tudo vale a 100% no balanço padrão da opção; em 0 nada se mexe.
export const SENSACAO_DO_CORPO = {
  balanco: {
    /** Balanço vertical, em metros, andando e correndo. */
    caminhadaEmMetros: 0.028,
    corridaEmMetros: 0.05,
    /** Quanto a pessoa anda por ciclo completo (dois passos): o balanço segue o passo. */
    passadaDaCaminhadaEmMetros: 1.5,
    passadaDaCorridaEmMetros: 2.1,
    /** O lado balança metade do vertical. */
    parteDoLado: 0.5,
  },
  /** Cair: a câmera afunda em proporção à velocidade do pouso e volta. */
  pouso: {
    mergulhoPorMetrosPorSegundo: 0.012,
    mergulhoMaximoEmMetros: 0.12,
    velocidadeDaQuedaMinimaEmMetrosPorSegundo: 3,
    recuperacaoEmSegundos: 0.18,
  },
  /** Inclina ao andar de lado. */
  grausParaAndarDeLadoRolagem: 0.6,
  rolagemEmSegundos: 0.12,
  hand: {
    /** A mão fica para trás do olhar: quanto por radiano de giro, e quanto leva para voltar. */
    atrasoEmMetrosPorRadian: 0.35,
    atrasoMaximoEmMetros: 0.08,
    atrasoEmSegundos: 0.1,
    balancoEmMetros: 0.012,
    /** Correndo, recolhe (chega para trás e para baixo); no ar, abre para o lado. */
    fundoDaPuxadaDaCorridaEmMetros: 0.05,
    quedaDaCorridaEmMetros: 0.03,
    arAbertoEmMetros: 0.04,
    elevacaoDoArEmMetros: 0.02,
    misturaEmSegundos: 0.12,
  },
} as const;
