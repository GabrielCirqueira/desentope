/** O monte de folhas que o rastelo arrasta (F02). */
export const DESENHO_DO_RASTELO = {
  modeloDaFolha: 'leaf-wide',
  /** Do nível 5 em diante, a garrafa e o papel soltos aparecem no meio das folhas. */
  modeloDaGarrafa: 'bottle',
  /** Do 10 em diante, um funil de folhas gira em cima dos dentes. */
  redemoinho: {
    deNivel: 10,
    alturaEmMetros: 0.55,
    peEmMetros: 0.12,
    topoEmMetros: 0.42,
    voltasPorSegundo: 0.9,
    subidaEmSegundos: 1.4,
  },
  modeloDoAmontoado: 'leaves-small',
  /** Folhas soltas desenhadas, no máximo, todas numa malha só. */
  folhasMaximas: 24,
  /** Onde os dentes aparecem na tela, de -1 a 1: o monte fica no chão embaixo desse ponto. */
  pontoDaTela: [0.17, -0.5],
  /** Olhando para o horizonte, o monte não passa desta distância. */
  maximoEmMetros: 2.2,
  /** O monte segue o rastelo com este atraso. */
  atrasoEmSegundos: 0.1,
  /** Tamanho do volume com o rastelo cheio, em relação ao modelo. */
  escalaDoAmontoado: 0.85,
  crescimentoDoAmontoadoEmSegundos: 0.12,
  escalaDaFolha: 0.62,
  /** As folhas se espalham em volta e por cima do volume, com ele cheio. */
  espalhamentoEmMetros: 0.42,
  pilhaEmMetros: 0.24,
  elevacaoEmMetros: 0.03,
  /** Soltou: rodopiam para a mochila neste tempo; a última sai um pouco depois da primeira. */
  vooEmSegundos: 0.5,
  parteDoEscalonarDoVoo: 0.35,
  arcoDoVooEmMetros: 0.55,
  redemoinhoEmMetros: 0.35,
  voltasDoRedemoinho: 1.5,
  rodopioEmRadianos: 9,
  escalaFinal: 0.25,
  anguloDouradoEmRadianos: 2.4,
} as const;
