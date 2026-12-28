// Tempos, forças e quantidades dos efeitos da puxada. Em desenvolvimento, salvar
// este arquivo muda o jogo na hora, sem recarregar.
export const SENSACAO = {
  particulas: {
    reserva: 240,
    porPuxada: 10,
    porBatida: 4,
    sizeMeters: 0.07,
    velocidadeEmMetrosPorSegundo: 2.2,
    gravidadeEmMetrosPorSegundo: 7,
    vidaEmSegundos: 0.5,
  },
  voando: {
    /** Tamanho da peça em voo, por camada (as folhas e garrafas são pequenas demais ao natural). */
    escalaPorArea: { leaves: 1.8, bags: 1.1, bottles: 1.3, concrete: 1.2 } as Record<
      string,
      number
    >,
    porModelo: 8,
    maximoPorPuxada: 6,
    escalaInicial: 0.8,
    escalaFinal: 0.12,
    espalhamentoEmMetros: 0.5,
    /** Com o pegador, a peça só sai do chão depois que a garra fecha. */
    esperaDaGarraEmSegundos: 0.07,
    /** Onde a mochila fica, em relação aos olhos: direita, cima, frente negativa. */
    desvioDaMochila: [0.5, -1, -0.6],
    /** Onde as peças caem quando a mochila esvazia no carrinho, acima do chão. */
    alturaDaQuedaDoCarrinhoEmMetros: 0.6,
  },
  /** O monte que está sendo puxado balança, murcha aos poucos e, na última peça, estoura. */
  pile: {
    /** Altura do monte desabado, em relação à de antes. */
    alturaDesabada: 0.35,
    particulasDaQueda: 14,
    /** Tempo para a altura alcançar o que falta: o monte abaixa aos poucos, sem degrau. */
    suaveEmSegundos: 0.2,
    /** Quanto o monte se inclina na direção da puxada, no ponto mais forte do balanço. */
    gingadoEmRadianos: 0.05,
    decaimentoDoGingadoEmSegundos: 0.25,
    ondasDoGingadoPorSegundo: 7,
    /** Nas últimas peças o balanço cresce. */
    ultimasPecas: 5,
    fatorDoUltimoGingado: 2.5,
    /** O estouro da última peça, em partículas, e quanto o chão treme. */
    particulasDoEstouro: 36,
    /** A cada leva que cai, o monte tomba mais este tanto para quem puxa. */
    inclinacaoDoQuartoEmRadianos: 0.06,
    /** Monte de folhas boia: a base fica este tanto abaixo da água, para não sumir dentro dela. */
    afundarDaFolhaEmMetros: 0.05,
  },
  /** O tranco de quando um monte desaba: o desenho para por este instante (nada, sem tremor). */
  congelamentoDoDesabamentoEmSegundos: 0.04,
  /** Ralo que abre: um jato de água de onde estava o entupimento. */
  drain: {
    /** Os respingos do primeiro e do segundo tranco. */
    respingos: [10, 28] as readonly number[],
    particulasDoEstouro: 34,
    alturaDoEstouroEmMetros: 0.15,
  },
  /** Lavar: espuma da vassoura e o brilho de quando a sujeira acaba. */
  lavagem: {
    particulasDaEspuma: 6,
    espuma: {
      cor: 0xf4fbff,
      forma: [0.7, 0.7, 0.7] as const,
      escalaDaGravidade: 0.8,
      cambalhotaEmRadianosPorSegundo: 0,
    },
    particulasDoBrilho: 16,
    brilho: {
      cor: 0xfff6c8,
      forma: [0.5, 0.5, 0.5] as const,
      escalaDaGravidade: -0.2,
      cambalhotaEmRadianosPorSegundo: 3,
    },
    /** Altura da faísca, acima do chão da sujeira. */
    alturaDoBrilhoEmMetros: 0.4,
  },
  /** Objeto grande: três estágios (treme, inclina, solta) e o voo até o caminhão. */
  big: {
    /** Quanto ele treme em cada terço do progresso, em metros. */
    tremorEmMetros: [0.015, 0.035, 0.05],
    ondasDoTremorPorSegundo: 26,
    /** Quanto ele se inclina para quem puxa, na hora em que solta: 12 graus. */
    inclinacaoMaximaEmRadianos: 0.21,
    /** O tranco na câmera quando ele solta, em relação ao de uma puxada. */
    tremorDaSoltura: 2.5,
    /** Cada vez que ele cede: o lodo espirra e a câmera sente. */
    alturaDoRespingoEmMetros: 0.15,
    respingosAoCeder: 26,
    tremorAoCeder: 1.4,
    vooEmSegundos: 1.2,
    /** Altura do arco, acima da reta entre o ponto de saída e o caminhão. */
    arcoEmMetros: 4.5,
    /** Abaixo de 1, o arco sobe mais depressa do que desce. */
    potenciaDoArco: 0.75,
    /** Onde ele pousa, acima da origem do caminhão. */
    alturaDoPousoEmMetros: 1.6,
    particulasDoPouso: 30,
    /** Ao soltar, ele estufa antes de voar. */
    escalaDoEstalo: 0.25,
    estaloEmSegundos: 0.18,
    /** O caminhão balança quando o objeto cai nele. */
    balancoDoCaminhaoEmRadianos: 0.045,
    balancoDoCaminhaoEmSegundos: 0.7,
    ondasDoBalancoDoCaminhaoPorSegundo: 4,
  },
  tremor: { radianos: 0.008, segundos: 0.14, ondasPorSegundo: 34 },
};

import.meta.hot?.accept((proximo) => {
  if (proximo) Object.assign(SENSACAO, proximo.FEEL);
});

/** A ferramenta de chão na tela, enquanto não há modelos. */
export const DESENHO_DA_FERRAMENTA_DO_CHAO = {
  /** Onde o cabo sai da tela, no espaço da câmera. */
  pegada: { x: 0.42, y: -0.5, z: -0.62 },
  /** Trocando de ferramenta, a cabeça some para os pés da pessoa e volta de lá. */
  /** Nível 15: a espuma nas duas bordas da faixa. Bolhas por lado, tamanho e o quanto fervem. */
  espuma: {
    porLado: 14,
    comprimentoEmMetros: 0.75,
    bolhaEmMetros: 0.13,
    ferverRadianosPorSegundo: 11,
    cor: 0xf4fbff,
  },
  parteGuardada: 0.1,
  guardadoEmMetros: 0.5,
  flutuacaoEmMetros: 0.015,
  elevacaoEmMetros: 0.3,
  elevacaoPorSegundo: 6,
  /** A cabeça chega atrasada na curva e inclina, no máximo, isto. */
  inclinacaoPorRadian: 0.9,
  inclinacaoMaximaEmRadianos: 0.14,
  gotasParaForaVelocidade: 1.6,
  /** Trocou de ferramenta: a velha encolhe e a nova entra girando. */
  encolhimentoEmSegundos: 0.12,
  rodopioEmSegundos: 0.3,
  suavizarDoCrescimentoEmSegundos: 0.12,
  quantidadeDeGotas: 160,
  corDasGotas: 0x3f2d20,
  gotasEmMetros: 0.045,
  gravidadeDasGotas: 9,
} as const;

/** O placar "praça limpa", no alto do prédio do norte: o modelo e o que se escreve na tela dele. */
export const PLACAR = {
  x: 0,
  /** A base dos pés do modelo; a tela fica 3,4 m acima. */
  y: 8.4,
  z: -27.6,
  larguraEmPixels: 1024,
  alturaEmPixels: 389,
  fundo: '#141a22',
  cor: '#ffd23f',
  letraDoRotulo: 'bold 90px sans-serif',
  letraDoNumero: 'bold 210px sans-serif',
  alturaDoRotulo: 0.24,
  alturaDoNumero: 0.66,
  corDaPiscada: '#7a6a1a',
  piscadaEmMs: 500,
} as const;

/** O chão recém-limpo brilha molhado e seca. */
export const MOLHADO = {
  /** O brilho de água some neste tempo. */
  brilhoEmSegundos: 4,
  /** O valor guardado dura mais: na grama do parque ela leva este tempo para levantar. */
  secoEmSegundos: 4,
  /** A imagem é reenviada no máximo de quantos em quantos quadros enquanto seca. */
  quadrosDoIntervalo: 2,
  /** Só molha a casa de onde o lodo quase todo saiu. */
  limpoAbaixo: 64,
} as const;

/** A grama recém-limpa do parque: amarelada, e volta ao verde com um balanço leve. */
export const SUBIDA_DA_GRAMA = {
  cor: 0xb5a14e,
  parteDoGingado: 0.14,
  gingadoEmHertz: 0.9,
  /** Quantas ondas do balanço cabem num metro. */
  ondasPorMetro: 0.7,
} as const;
