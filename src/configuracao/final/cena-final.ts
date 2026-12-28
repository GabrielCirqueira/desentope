// A cena do fim: arrancar o tampão, a água girar e a praça secar.
export const FINAL = {
  /** Quanto tempo segurando para o tampão soltar. */
  seguradaEmSegundos: 5,
  /** Soltando, quanto do progresso volta por segundo segurado perdido. */
  taxaDaSoltura: 0.5,
  raloEmSegundos: 8,
  /** A lama que sobrou na calçada recua para o bueiro, a partir desta distância. */
  lamaAteEmMetros: 38,
  levarLamaACadaEmSegundos: 0.2,
  /** Enquanto a água desce, chega um morador a cada tanto, em roda no bueiro. */
  morador: { chegaACadaEmSegundos: 0.5, raioEmMetros: 6.5 },
  /** Só vale segurar para soltar o tampão perto dele. */
  alcanceDoTampaoEmMetros: 4,
  /** A festa na fonte, antes da tela final. */
  comemoracaoEmSegundos: 10,
  /** Onde a pessoa chega para a festa: tantos metros atrás da fonte. */
  fundoDaComemoracaoEmMetros: 10,
  /** Quanto tempo a foto da região limpa fica na tela. */
  fotoEmSegundos: 7,
  /** Água que sobra para a cena depois da última peça. */
  reservaDaAguaEmMetros: 0.25,
} as const;

export const DESENHO_DO_FINAL = {
  etapasDaRachadura: 3,
  /** Cidade 100%: fogos durante estes segundos. */
  fogosEmSegundos: 10,
  /** O troféu do Cidade 100%, ao lado da fonte da praça. */
  trophy: { dx: 3.2, dz: 0.6, escala: 2.2 },
  tremorEmMetros: 0.04,
  /** Quanto cada pedaço se afasta a cada estágio de rachadura. */
  divisaoEmMetros: 0.07,
  divisaoEmRadianos: 0.12,
  estouroEmSegundos: 1.6,
  estouroParaForaEmMetros: 4.5,
  estouroParaCimaEmMetros: 3.5,
  rodopioDoEstouroEmRadianos: 6,
  /** O bueiro grande, no meio da praça: o tampão, o redemoinho e a câmera do final ficam nele. */
  center: { x: 0, z: -4 },
  /** A praça nítida e a cidade em volta sumindo. */
  neblinaDaFoto: { near: 95, far: 260 },
  /** Os pássaros sobem do chão enquanto a água desce. */
  revoadaEmSegundos: 4,
  camera: {
    // Por cima do telhado do sul: a praça enche a tela e os prédios tapam o que há atrás.
    position: [9, 34, 31],
    alvo: [0, 0, -5],
    subidaEmSegundos: 2,
    voltaEmSegundos: 1.5,
  },
  /** A cena da Feira e do Parque: do começo da rua para o alto, olhando ao longo dela. */
  cameraDaRegiao: {
    market: { de: [-22, 6, -4], ate: [-19, 17, -4], alvo: [2, 0, -4] },
    park: { de: [-22, 7, 6], ate: [-18, 21, 14], alvo: [2, 0, -3] },
  },
  redemoinho: {
    raioEmMetros: 9,
    profundidadeEmMetros: 0.2,
    esmaecimentoEmSegundos: 2,
    trechos: 72,
  },
} as const;

/** Os fogos do Cidade 100%: rajadas no céu da praça. */
export const FOGOS = {
  estouros: 6,
  faiscas: 90,
  estouroEmSegundos: 1.6,
  raioEmMetros: 5,
  faiscaEmMetros: 0.22,
  alturaEmMetros: 13,
  espalhamentoEmMetros: 14,
  quedaEmMetros: 2.5,
  cores: [0xffd45c, 0xf2662b, 0x4fb8a8, 0x3d7dd8, 0xe8556d, 0xffffff],
} as const;

export const PAPEL_COLORIDO = {
  quantidade: 260,
  sizeMeters: 0.22,
  raioEmMetros: 11,
  alturaEmMetros: 7,
  quedaEmMetrosPorSegundo: 1.3,
  segundos: 10,
  cores: [0xffd45c, 0xf2662b, 0x4fb8a8, 0x3d7dd8, 0xe8556d, 0xffffff],
} as const;
