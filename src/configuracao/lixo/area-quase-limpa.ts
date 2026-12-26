// Quando uma área está quase limpa. Só o localizador por enquanto.
export const LOCALIZADOR = {
  /** Com tantas peças ou menos na área, as que faltam ganham um feixe de luz. */
  pecasRestantesNoMais: 10,
  fachosMaximos: 40,
  raioEmMetros: 0.06,
  alturaEmMetros: 14,
  cor: 0xfff0a0,
  opacidade: 0.55,
  /** Quantas vezes por segundo a lista de feixes é refeita. */
  atualizacaoPorSegundo: 4,
} as const;

/** A onda que sai do ralo quando a área acaba. */
export const ONDA = {
  segundos: 3,
  raioEmMetros: 11,
  elevacaoEmMetros: 0.12,
  cor: 0xbff4ff,
  opacidade: 0.8,
  /** Espessura do anel, em parte do raio. */
  parteDoAnel: 0.12,
} as const;

/** A praça voltando à vida, por área e pelo total limpo. */
export const REABERTURA = {
  /** Cada mudança leva este tempo, na frente da pessoa. */
  mudancaEmSegundos: 4,
  /** Frações do total em que algo muda. */
  passarosEm: 0.25,
  fonteEm: 0.75,
  lampadasEm: 1,
  /** Faixa na tela a cada marco. */
  marcos: [0.25, 0.5, 0.75, 1],
  flores: {
    porAncora: 14,
    anelEmMetros: 0.85,
    alturaEmMetros: 0.22,
    sizeMeters: 0.11,
    cores: [0xff6f9c, 0xffd84a, 0xf4f4ff, 0xff8a3d, 0xb48cff],
    /** Peças do mapa em volta das quais as flores nascem. */
    ancoras: [
      'sidewalk-tree',
      'planter',
      'planter-square',
      'flower-bed',
      'lamp-post',
      'palm',
      'tree-large',
      'bench',
      'newsstand',
    ],
  },
  lampadas: {
    model: 'lamp-post',
    cabecaEmMetros: 3.55,
    /** De dia, só a lâmpada acesa; o halo cresce até o tamanho cheio quando o sol baixa. */
    raioEmMetros: 0.42,
    parteDeDia: 0.24,
    solAltoEmGraus: 30,
    solBaixoEmGraus: 5,
    cor: 0xffdf8a,
    opacidade: 0.75,
    /** O poste consertado deixa os da área dele assim. */
    reforco: 1.5,
  },
  passaros: {
    quantidade: 14,
    alturaEmMetros: 17,
    raioEmMetros: 19,
    voltasPorSegundo: 0.035,
    vaoEmMetros: 0.55,
    abanosPorSegundo: 2.2,
    cor: 0x2b2f38,
  },
  borboletas: {
    quantidade: 24,
    vaoEmMetros: 0.13,
    metrosParaPassear: 0.9,
    alturaEmMetros: 0.9,
    abanosPorSegundo: 6,
    cor: 0xffb63d,
  },
  fountain: {
    x: 0,
    y: 0.6,
    z: -25.4,
    corDoJato: 0xd8f6ff,
    pingos: 90,
    jatoEmMetros: 1.5,
    espalhamentoEmMetros: 1.3,
    inicioEmMetros: 1.7,
    quedaEmMetros: 0.07,
    cicloEmSegundos: 1.4,
  },
} as const;
