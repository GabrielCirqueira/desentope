/** Os portões da praça: grade, cones e a abertura. */
export const DESENHO_DO_PORTAL = {
  ladoDoConeEmMetros: 1.6,
  coneEmEmMetros: 1,
  abertoEmSegundos: 1,
  /** A grade gira meia volta para o lado, como uma porta de dobradiça. */
  anguloAberto: -Math.PI / 2,
  puloDoConeEmSegundos: 0.6,
  puloDoConeEmMetros: 0.8,
  /** A placa com o destino, acima da grade. */
  placa: {
    nomes: { plaza: 'Praça', market: 'Feira', park: 'Parque' },
    larguraEmMetros: 2.6,
    alturaEmMetros: 0.7,
    centroEmMetros: 3,
    larguraEmPixels: 416,
    alturaEmPixels: 112,
    letra: '900 70px sans-serif',
    fundo: '#1f6b43',
    cor: '#fff4d6',
  },
  /** A luz em volta do vão quando é hora de ir para lá. */
  chamado: {
    larguraEmMetros: 4.4,
    alturaEmMetros: 3.4,
    bordaEmMetros: 0.22,
    cor: 0xffcf4d,
    opacidade: 0.55,
    opacidadeDoPulso: 0.3,
    pulsosPorSegundo: 0.7,
  },
} as const;

// Como a praça mostra consertos e portas.
export const DESENHO_DA_REABERTURA = {
  /** A peça quebrada treme, encolhe até este tamanho e some; a inteira nasce menor e assenta. */
  escalaDoFimQuebrado: 0.9,
  escalaDoComecoInteiro: 0.8,
  escalaDoPassarDoPontoInteiro: 1.05,
  tremorEmMetros: 0.04,
  /** A tábua solta gira, cai até o chão, saindo da parede, fica um tempo e some. */
  quedaDaTabuaEmSegundos: 0.55,
  chaoDaTabuaEmMetros: 0.06,
  tabuaParaForaEmMetros: 0.7,
  rodopioDaTabuaEmRadianos: 1.3,
  ficadaDaTabuaEmSegundos: 6,
  /** O cartaz voa (lado, alto, para fora) e a lama escorre na terceira tábua. */
  quedaDoCartazEmSegundos: 0.9,
  vooDoCartaz: [1.2, 0.9, 1.8],
  rodopioDoCartazEmRadianos: 6,
  afundarDaLamaEmMetros: 0.35,
  deslizeDaLamaEmSegundos: 1.2,
  parteDoEspalhamentoDaLama: 0.08,
  /** O que sobra da porta de aço enrolada. */
  parteRoladaDaPortaDeEnrolar: 0.02,
  /** Fazendo força a porta só ameaça subir; aberta, enrola no tempo do som da porta de aço. */
  parteDaSeguradaDaPortaDeEnrolar: 0.2,
  portaDeEnrolarAbertaEmSegundos: 2.2,
} as const;

/** O carrinho da feira: onde o lixo aparece dentro e como balança. */
export const DESENHO_DO_CARRINHO = {
  corDaCarga: 0x6b5a4a,
  /** A caçamba do carrinho, como parte do tamanho do modelo. */
  parteDaLarguraDaCama: 0.7,
  parteDoComprimentoDaCama: 0.5,
  parteDaBaseDaCama: 0.5,
  parteDaSubidaDoNivel: 0.14,
  /** Cheio, o carrinho balança. */
  bamboleioEmRadianos: 0.03,
  bamboleioEmHertz: 7,
} as const;

/** A marca no chão onde a barraca será montada. */
export const DESENHO_DA_BARRACA = {
  corDaSujeira: 0x4a3524,
  parteDaMarca: 0.9,
  elevacaoDaMarcaEmMetros: 0.03,
  /** A barraca que ainda não existe, no lugar dela. */
  transparente: {
    pronta: { cor: 0xffffff, opacidade: 0.8 },
    suja: { cor: 0x9aa3b8, opacidade: 0.42 },
    /** Um tanto acende sozinho: na sombra ela não some. */
    luzPropria: 0.12,
    conferirEmSegundos: 0.5,
  },
} as const;

/** O gramado que nasce em volta de cada planta do parque. */
export const GRAMADO = {
  raioEmMetros: 4,
  cor: 0x6cbf4a,
  opacidade: 0.55,
  elevacaoEmMetros: 0.045,
  /** Pontinhos de flor sobre o gramado. */
  flores: 5,
  coresDaFlor: [0xffd23f, 0xff7aa8, 0xffffff],
  raioDaFlorEmMetros: 0.08,
} as const;

/** A loja aberta. Medidas no modelo da loja: a frente é +z. */
export const LOJA_ABERTA = {
  /** A luz quente da vitrine: um plano claro por cima do vidro, sem luz nova na cena. */
  brilho: {
    larguraEmMetros: 3.3,
    alturaEmMetros: 1.9,
    centroEmMetros: 1.2,
    paraForaEmMetros: 1.14,
    cor: 0xffb45a,
    opacidade: 0.22,
  },
  /** Quem fica na porta de cada loja, na ordem de `SHOPS`: o padeiro na padaria. */
  vendedores: ['baker', 'man', 'grandma', 'man', 'grandma', 'kid', 'grandma', 'man'],
  pontoDoVendedor: [1.35, 0, 1.55],
  respiracaoDoVendedorEmMetros: 0.012,
  /** O saquinho de moedas do aluguel cheio, acima do toldo. */
  saco: {
    raioEmMetros: 0.52,
    alturaEmMetros: 3.75,
    paraForaEmMetros: 1.2,
    balancoEmMetros: 0.08,
    cor: 0xffc83d,
    corDoBrilho: 0x6b4a00,
    corDaAmarracao: 0x7a3b1e,
  },
  /** As moedas do aluguel. `telaDoContador` é o contador na tela, de -1 a 1. */
  rent: {
    moedasMinimas: 4,
    moedasMaximas: 12,
    vaoEmSegundos: 0.05,
    vooEmSegundos: 0.8,
    arcoEmMetros: 0.9,
    inicioEmMetros: 1.6,
    telaDoContador: [0.88, 0.86],
    contadorEmMetros: 1.4,
  },
} as const;
