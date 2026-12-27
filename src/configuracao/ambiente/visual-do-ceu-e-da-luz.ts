// O visual do céu e da luz. As cores que mudam com a partida ficam em weather.ts.
export const OLHAR = {
  /** Raio da cúpula do céu: o desenho a põe no fundo, então o tamanho não importa. */
  raioDaCupulaDoCeuEmMetros: 10,
  trechosDaCupulaDoCeu: { largura: 48, altura: 24 },
  /** Lado de cada face da imagem do céu. */
  imagemDoCeuEmPixels: 768,
  /** A imagem só é refeita quando as cores ou o sol mudam mais que isto. */
  diferencaDoRegravarDoCeu: 0.03,
  corDaNuvem: 0xffffff,
  corDaSombraDaNuvem: 0xa9b9d2,
  /** Velocidade com que as nuvens andam. */
  derivaDaNuvemPorSegundo: 0.004,
  /** Chão do ambiente, para o reflexo de baixo não ficar preto. */
  corDoTerrenoDoAmbiente: 0xa99c86,
  raioDoTerrenoDoAmbienteEmMetros: 9,
  yDoTerrenoDoAmbienteEmMetros: -0.6,
  sigmaDoDesfoqueDoAmbiente: 0.02,
  sombra: {
    meioEmMetros: 40,
    pertoEmMetros: 1,
    longeEmMetros: 190,
    bias: -0.0009,
    normalBias: 0.06,
    raio: 2.2,
  },
  /** A cidade ao longe: caixas com janelas na névoa, em uma chamada de desenho. */
  horizonte: {
    quantidade: 150,
    semente: 7,
    xDoCentro: 0,
    zDoCentro: -4,
    internoEmMetros: 74,
    espalhamentoEmMetros: 80,
    larguraMinimaEmMetros: 8,
    alcanceDaLarguraEmMetros: 8,
    alturaDaBaseEmMetros: 12,
    crescimentoDaAlturaPorMetro: 0.16,
    alcanceDaAlturaEmMetros: 18,
    cor: 0xdfe6ea,
    janelaEmMetros: { x: 2.2, y: 3 },
  },
  /** As ruas e quadras em volta: só se veem do alto, na abertura, no final e nas fotos. */
  quadras: {
    raioEmMetros: 190,
    elevacaoEmMetros: -0.35,
    passoEmMetros: 22,
    ruaEmMetros: 7,
    /** Os prédios das quadras ficam entre a praça e o horizonte. */
    predios: { deEmMetros: 44, ateEmMetros: 78, alturaMinimaEmMetros: 5, alcanceEmMetros: 4 },
    semente: 11,
    corDaRua: 0x5d6068,
    corDaCalcada: 0xb9ad98,
    corDaFaixa: 0xe8e2d0,
  },
  /** Tom e cor, aplicados no próprio material. */
  grade: {
    exposicao: 0.9,
    saturation: 1.1,
    contraste: 1.05,
  },
  /** Água. */
  water: {
    /** O corte do reflexo fica um pouco abaixo da água, para a borda não aparecer. */
    desvioDoRecorteEmMetros: 0.04,
    forcaDaOndulacao: 0.013,
    escalaDaOndulacao: 0.55,
    espumaEmMetros: 0.16,
    /** Até esta altura a água vira poça, com a borda irregular. */
    pocaEmMetros: 0.05,
    fatorRaso: 1.25,
    fatorFundo: 0.5,
    visivelAcimaEmMetros: 0.01,
    /** Quanto a água cobre o piso, olhando de cima: rasa quase nada, funda e longe o verde fecha. */
    coberturaRasa: 0.12,
    coberturaFunda: 0.8,
    /** Rasa e vista de longe: o piso limpo continua mais claro que a lama. */
    coberturaAoLonge: 0.25,
    fundaEmMetros: { de: 0.9, ate: 2.2 },
    longeEmMetros: { de: 14, ate: 45 },
    /** O reflexo olhando para baixo não passa disto; perto do horizonte cresce até o outro. */
    reflexoParaBaixo: 0.13,
    reflexoAoLonge: 0.2,
    /** O quanto o reflexo é borrado, de perto e a partir de 14 m: não se reconhece janela nele. */
    borrado: { perto: 2, longe: 4.5 },
    /** Seno do ângulo do olhar em que um vira o outro. */
    horizonte: { de: 0.05, ate: 0.24 },
  },
  /**
   * O material leve do cenário e do lixo (art/prototipos/leve/REFORMA.md): a luz é calculada no
   * vértice, com a sombra de contato já gravada, e o detalhe vem de uma imagem feita na abertura.
   */
  superficie: {
    /** Quanto da luz do céu e do chão chega. Compensa o reflexo de ambiente que este material não usa. */
    escalaDoAmbiente: 3.1,
    escalaDoSol: 1,
    /** Contraste da sombra de contato gravada: 0 é o mais forte, 1 o mais suave (usa o valor puro). */
    maciezDaOclusao: 1,
    tamanhoDoDetalheEmPixels: 512,
    anisotropyDoDetalhe: 2,
    /** O detalhe do piso só cobre o que está abaixo desta altura. */
    chaoMaximoEmMetros: 0.75,
    /** Quanto acima da água o piso e a parede ainda ficam molhados. */
    alturaMolhadaEmMetros: 0.25,
    escurecerMolhado: 0.62,
    /** O piso embaixo da água quase não escurece: chão limpo tem de parecer limpo. */
    escurecerPisoMolhado: 0.96,
    gingadoEmMetros: 0.045,
    /** Folha mais perto do olho que isto não aparece. */
    folhaEscondeEmMetros: 0.9,
    velocidadeDoGingado: 1.3,
  },
} as const;

/** A lama sobre os montes. */
export const CAMADA = {
  /** Altura de lama quando nada foi lavado: passa de qualquer monte. */
  cheioEmMetros: 2.5,
  /** Quanto ela cobre em cima e dos lados: o material ainda se reconhece. */
  parteDoTopo: 0.75,
  parteDoLado: 0.4,
  /** Lavado, o material fica este tanto mais claro: é a cor dele sem poeira. */
  brilhoLavado: 0.7,
} as const;
