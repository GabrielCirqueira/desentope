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
  finaEmbaixo: { parte: 0.2, folgaEmMetros: 0.1, passagemEmMetros: 0.35 },
} as const;

/** A imagem do relevo, feita uma vez na abertura. Ela se repete a cada tantos metros, sem emenda. */
export const RELEVO_ASSADO = { ladoEmPontos: 1024, metros: 20 } as const;

/** A malha que dá altura de verdade à lama. Fora dela o piso pinta a mesma lama, sem altura. */
export const MANTO = {
  metros: 12,
  /** No último metro a altura desce até o chão. */
  passagemEmMetros: 1.2,
  /** Um pouco abaixo do chão onde não há lama, para o piso limpo aparecer. */
  abaixoDoChaoEmMetros: 0.006,
  /** Até onde vai a folha lisa por cima da água, contando do jogador. */
  alcanceDaFolhaEmMetros: 70,
} as const;
