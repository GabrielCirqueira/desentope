// Como a lama aparece: grossura, cor, brilho e a malha em volta de quem joga.

export const LAMA = {
  /** Multiplica a altura do relevo assado: 1,87 dá uns 14 cm em média e até 22 cm nos montinhos. */
  grossura: 1.87,
  /** Do fundo molhado, quase preto, ao alto fosco. Cores já no espaço em que a luz é calculada. */
  corDoFundo: [0.017, 0.0105, 0.0065],
  corDoAlto: [0.075, 0.046, 0.027],
  /** No Leve não há brilho nem relevo: a cor é mais clara, para a lama não virar um buraco preto. */
  claridadeDoLeve: 1.9,
  /** Os dois tons do Cartoon, entre o fundo e o alto. */
  tonsDoCartoon: { escuro: 0.3, claro: 0.85 },
  aspereza: { fundo: 0.24, alto: 0.5 },
  /** O reflexo do sol não passa disto, e quanto do céu o fundo molhado espelha. */
  brilhoMaximo: 0.6,
  reflexoDoCeu: 0.018,
  /** De longe o molhado perde o brilho fino, que viraria pontinhos piscando. */
  brilhoAcabaEmMetros: { de: 5, ate: 24 },
  /** A lama que junta na beirada da passada, na altura máxima. */
  cordaoEmMetros: 0.06,
  /** Quanto a beirada escurece o piso limpo e a que distância a sombra chega. */
  sombraDaBeirada: 0.55,
  alcanceDaSombraEmMetros: 0.09,
  /** Em volta de lixo solto e ralo a lama é fina, para nada ficar enterrado; na mancha não há. */
  finaEmbaixo: {
    parte: 0.1,
    folgaEmMetros: 0.1,
    folgaDoSoltoEmMetros: 0.2,
    passagemEmMetros: 0.35,
  },
  /** Embaixo de um monte também é fina: até o monte quase no fim aparece mais da metade. */
  parteEmbaixoDoMonte: 0.2,
} as const;

/** Folhas, cascas e bagaço por cima da lama da feira. É só pintura: não se recolhe. */
export const RESTOS_DA_FEIRA = {
  /** No Cartoon, a lama da feira na sombra recebe este tanto mais de luz, para não ficar preta. */
  luzNaSombraDoCartoon: 2.2,
  /** De longe eles são menores que um ponto da tela: somem, e a placa trabalha menos. */
  somemEmMetros: 16,
  /** No máximo um resto por quadrado deste lado, nesta parte dos quadrados onde há montinho. */
  quadradoEmMetros: 0.2,
  parteDosQuadrados: 0.3,
  meioCompridoEmMetros: 0.075,
  meiaLarguraEmMetros: 0.032,
  /** Os montinhos seguem a mancha da imagem de detalhe: entre estes dois tons, de nada a cheio. */
  montinho: { porMetro: 0.06, de: 0.3, ate: 0.6 },
  /** Laranja, amarelo, verde e vermelho, no espaço em que a luz é calculada. */
  cores: [
    [0.25, 0.085, 0.02],
    [0.26, 0.18, 0.04],
    [0.065, 0.1, 0.025],
    [0.18, 0.035, 0.025],
  ],
} as const;

/** A imagem do relevo, feita uma vez na abertura. Ela se repete a cada tantos metros, sem emenda. */
export const RELEVO_ASSADO = { ladoEmPontos: 1024, metros: 20 } as const;

/** A descida da lama até o piso limpo, tirada de uma cópia borrada da máscara. */
export const BARRANCO = {
  metros: 0.25,
  /** Lado da cópia borrada. */
  ladoEmPontos: 512,
  /** A altura começa a subir quando esta parte da volta tem lama. */
  sobeDesde: 0.42,
  /** Com esta parte da volta em lama, o morro já passou da linha da água. */
  passaDaAguaEm: 0.85,
  /** O cordão da beirada, borrado, fica com esta parte da altura. */
  parteDoCordao: 0.6,
  /** Disco em que se mede o tamanho do pedaço: quanto dele tem lama. */
  raioDoTamanhoEmMetros: 0.55,
  /** Pedaço pequeno é baixo: até 40 cm, rente ao chão; até 1 m, pouco mais; maior, inteiro. */
  pedaco: {
    tetoDoPequenoEmMetros: 0.02,
    tetoDoMedioEmMetros: 0.06,
    ehMedio: { de: 0.08, ate: 0.35 },
    ehGrande: { de: 0.56, ate: 0.85 },
    /** Folga acima da maior lama: com o pedaço grande, o teto não corta nada. */
    semTetoEmMetros: 0.3,
  },
  /** O lado do barranco nunca fica abaixo desta parte da claridade do alto. */
  claridadeMinimaDoLado: 0.45,
} as const;

/** A malha fina que dá altura à lama em volta de quem joga. Fora dela, outra mais larga faz o mesmo. */
export const MANTO = {
  metros: 12,
  /** A malha larga entra este tanto por baixo da fina, para não abrir fresta na emenda. */
  sobraDaEmendaEmMetros: 0.4,
  /** O espaço entre os pontos da malha larga. */
  malhaLargaEmMetros: 0.26,
  /** A malha larga é cortada em tantos pedaços por lado: o que está fora da vista ou limpo não é desenhado. */
  pedacosPorLado: 8,
  /** Do fundo ao alto de um pedaço, para saber se ele aparece. */
  alturaDoPedacoEmMetros: 1.5,
  /** Um pouco abaixo do chão onde não há lama, para o piso limpo aparecer. */
  abaixoDoChaoEmMetros: 0.006,
  /** Só no Leve: até onde vai a folha lisa por cima da água, contando do jogador. */
  alcanceDaFolhaEmMetros: 70,
} as const;
