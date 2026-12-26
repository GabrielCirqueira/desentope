// O que cada objeto grande da feira faz ao ser arrancado (F28, tópico 189).

/** As latinhas que caem da máquina de bebida: soltos de verdade, que se catam. */
export const LATINHAS_DA_MAQUINA_DE_LATINHAS = {
  maquina: 'vending-machine',
  model: 'can',
  quantidade: 5,
  /** Onde caem, em volta de onde a máquina estava. */
  anelEmMetros: 1.1,
} as const;

export const ESPETACULO_DO_GRANDE = {
  /** Espera antes de voar, para o que o objeto faz no lugar ser visto. */
  seguradaEmSegundos: {
    'concrete-mixer': 0.6,
    arcade: 0.5,
    rowboat: 1,
    'kiddie-pool': 0.8,
  } as Record<string, number>,
  /** O barco sai arrastando de lado, este tanto, rangendo de um lado para o outro. */
  barco: { deslizeEmMetros: 2.2, balancoEmRadianos: 0.12, temposDoBalanco: 3 },
  /** A piscina murcha até esta parte da altura e se espalha um pouco. */
  reserva: { partePlana: 0.15, parteDoEspalhamento: 0.12 },
  /** A água da caixa: um disco que abre até o raio que ela lava. */
  derramamento: {
    aneis: 3,
    segundos: 2.6,
    abertoEmSegundos: 1,
    cor: 0x6fc7ff,
    opacidade: 0.5,
    elevacaoEmMetros: 0.04,
    /** Cada onda sai um pouco depois da outra. */
    parteDoVao: 0.25,
  },
  /** A betoneira balança até este giro e volta. */
  misturadorEmRadianos: 0.35,
  /** A tela do fliperama, na frente do modelo (+z). Fica acesa 1,7 s: a espera e o voo. */
  tela: {
    larguraEmMetros: 0.62,
    alturaEmMetros: 0.5,
    paraCimaEmMetros: 1.3,
    paraForaEmMetros: 0.46,
    cor: 0xbdf7ff,
  },
  notas: {
    quantidade: 3,
    segundos: 1.4,
    subidaEmMetros: 1.1,
    inicioEmMetros: 1.6,
    espalhamentoEmMetros: 0.55,
    sizeMeters: 0.22,
    cor: 0x22263f,
    /** Só de tempos em tempos, para os trancos seguidos não embolarem. */
    vaoEmSegundos: 0.5,
  },
  bolas: {
    quantidade: 8,
    segundos: 6,
    raioEmMetros: 0.11,
    inicioEmMetros: 0.9,
    metrosPorSegundo: 1.5,
    /** Freio por segundo: a bola vai parando. */
    arrasto: 0.9,
    cores: [0xffffff, 0xf2c14e, 0x2a6fdb, 0xd8322a, 0x7b4fb0, 0xf08030, 0x2e9e5b, 0x22263f],
  },
  papeis: {
    quantidade: 8,
    segundos: 6,
    larguraEmMetros: 0.24,
    alturaEmMetros: 0.32,
    cor: 0xfaf6ea,
    inicioEmMetros: 1.2,
    paraCimaEmMetrosPorSegundo: 3,
    paraForaEmMetrosPorSegundo: 1.3,
    gravidade: 6,
    /** Papel cai devagar. */
    quedaEmMetrosPorSegundo: 0.7,
    gingadoEmMetros: 0.25,
    gingadoEmHertz: 1.1,
    chaoEmMetros: 0.03,
  },
} as const;
