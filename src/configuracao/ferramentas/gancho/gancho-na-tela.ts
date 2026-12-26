/** O gancho lançado: a garra que voa, a corda e o que vem rolando. */
export const DESENHO_DO_GANCHO = {
  /** Abaixo desta altura do modelo é a garra; acima, o cabo que fica na mão. */
  topoDaGarraEmMetros: 0.42,
  escalaDaGarra: 1.25,
  /** Presas várias peças, as garras ficam lado a lado, a esta distância. */
  garrasMaximas: 4,
  vaoDaGarraEmMetros: 0.22,
  /** De onde a corda sai, em relação aos olhos: a ponta do cabo como aparece na tela. */
  pontaDaVara: [0.4, -0.22, -1],
  /** A corda: uma linha de 12 pontos. */
  pontosDaCorda: 12,
  ladosDaCorda: 5,
  raioDaCordaEmMetros: 0.009,
  corDaCorda: 0xc9a15e,
  /** Frouxa, ela cai e ondula este tanto no meio. */
  caimentoDaFolgaEmMetros: 0.38,
  ondaDaFolgaEmMetros: 0.12,
  ondas: 2,
  ondaEmRadianosPorSegundo: 11,
  /** Esticada, só treme. */
  tremorEmMetros: 0.012,
  tremorEmRadianosPorSegundo: 95,
  /** Parada, a corda puxa pouco: sobra este tanto da folga. */
  emPeFolga: 0.45,
  folgaEmSegundos: 0.12,
  /** Prende na face de cá do alvo: esta parte do raio dele. */
  parteDoSuperficie: 0.7,
  /** Pneu e metal rolam do monte até a pessoa. */
  rolagem: {
    segundos: 0.6,
    segundosParaEscalonar: 0.09,
    porModelo: 8,
    maximoPorPuxada: 4,
    /** Em relação ao tamanho natural, e no fim, ao entrar na mochila. */
    escala: 1,
    escalaFinal: 0.3,
    encolhimentoDe: 0.85,
    /** Ao se soltar do monte, a peça salta nesta parte do caminho. */
    parteDoSalto: 0.25,
    saltoEmMetros: 0.45,
    pulinhoEmMetros: 0.12,
    pulinhos: 3,
    espalhamentoEmMetros: 0.5,
  },
} as const;
