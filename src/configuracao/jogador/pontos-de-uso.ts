// Onde a pessoa precisa estar para usar cada ponto. É o nó `stand` de cada modelo, já com a
// posição e o giro dele no mapa da praça; um teste confere. Ficam de frente para a praça baixa.
export const INTERACOES = {
  // O raio conta do centro do modelo, já com a meia largura dele: chegar por qualquer lado basta.
  dumpster: { x: 0, z: 13.7, raioEmMetros: 3.4 },
  // A segunda caçamba, na calçada do norte.
  dumpsterNorth: { x: -4, z: -23.7, raioEmMetros: 3.4 },
  shop: { x: -10, z: 14, raioEmMetros: 2.8 },
  shelf: { x: 10, z: 14.5, raioEmMetros: 2.8 },
} as const;

/** Nas regiões de fora, o ponto de uso nasce da estação do mapa: a pessoa fica a esta distância dela. */
export const USO_DOS_POSTOS = {
  posicaoEmMetros: 1.5,
  raioDaCacambaEmMetros: 3.4,
  raioDaLojaEmMetros: 2.8,
} as const;

/** A mira: o que a pessoa quer usar quando segura o botão. */
export const MIRA = {
  /** A dica de um alvo aparece a tantas vezes o alcance. */
  parteDoAlcanceDaDica: 2,
  alcanceEmMetros: 2.6,
  /** O alvo mirado só se destaca mais perto que isto. */
  contornoEmMetros: 2.5,
  coneEmGraus: 12,
  /** O aviso de longe só vale bem no meio da mira. */
  coneLongeEmGraus: 5,
  /** A mancha no chão: até onde se lê o nome dela, e o quanto perto da água ou da cabeça ela conta. */
  alcanceDaManchaEmMetros: 3.4,
  coneDaManchaEmRadianos: 0.16,
  pertoDaManchaEmMetros: 0.9,
  /** A mira precisa ficar este tempo no alvo para puxar: passar os olhos não troca de ação. */
  permanenciaEmSegundos: 0.12,
  /** Segurando o botão, o alvo fica preso até a mira virar mais que isto. */
  travaEmGraus: 35,
  /** Quanto o alvo atual ganha na nota, para a mira não pular entre dois. */
  bonusAtual: 0.25,
  /** Peso da distância na nota, contra o do ângulo. */
  pesoDaDistancia: 0.5,
  /** Quanto a cor da instância mirada é multiplicada. Contorno em tela cheia custaria caro sem placa. */
  brilhoDoDestaque: 1.7,
  /** Com a mochila cheia, o mirado escurece em vez de acender: fica acinzentado. */
  brilhoComMochilaCheia: 0.55,
  /** Altura do ponto mirado sobre o chão do alvo, por tipo. */
  alturaDoCentroEmMetros: { loose: 0.1, pile: 0.6, big: 0.6, dirt: 0.05, drain: 0.05 },
} as const;

/** A prateleira dos raros. */
export const PRATELEIRA = {
  larguraDoNichoEmMetros: 0.4,
  alturaDoNichoEmMetros: 0.43,
  corDaSilhueta: 0x2b2b33,
  /** Longe disto, os 24 raros da prateleira nem são desenhados (somam uns 17 mil triângulos). */
  distanciaDoDesenhoEmMetros: 12,
  /** No nível Leve: os raros só aparecem ao chegar na prateleira. */
  distanciaDoDesenhoDaLuzEmMetros: 6,
} as const;

export const DESENHO_DA_VENDA = {
  /** Peças no ar ao mesmo tempo, por material. Vindo mais, voam só estas. */
  pecasMaximas: 24,
  /** De onde saem, a partir dos olhos: abaixo e à frente, na altura da mochila. */
  inicioEmMetros: { paraBaixo: 0.75, adiante: 0.35, lado: 0.3 },
  arcoEmMetros: 0.9,
  espalhamentoEmMetros: { x: 1.1, z: 0.45 },
  escalaDaPeca: 0.5,
  bamboleioEmRadianos: 0.02,
  bamboleiosPorSegundo: 7,
  /** A balança da caçamba continua tremendo este tempo depois da última peça. */
  assentamentoEmSegundos: 0.4,
  ponteiroEmRadianos: 1,
  atualizacaoDoMostradorEmSegundos: 0.1,
  mostrador: { larguraEmMetros: 0.5, alturaEmMetros: 0.24, larguraDoPixel: 128, alturaDoPixel: 64 },
  fundoDoMostrador: '#23262b',
  textoDoMostrador: '#f5b52e',
  /** Meia tampa, na borda de trás, do lado que não tem o visor. */
  tampa: {
    size: { x: 1.5, y: 0.06, z: 1.62 },
    nervuraEmMetros: 0.07,
    dobradica: { x: -0.76, y: 1.36, z: -0.8 },
    abertoEmRadianos: 1.75,
    quedaEmSegundos: 0.16,
    quiqueEmRadianos: 0.12,
    quiqueEmSegundos: 0.22,
    /** Depois de bater, fica fechada um pouco e abre devagar. */
    descansoEmSegundos: 1.1,
    abertoEmSegundos: 0.7,
  },
} as const;

/** O carrinho da feira: empurrado, enche direto, vira na caçamba. */
export const CARRINHO = {
  /** Cabe tantas mochilas. */
  mochilas: 4,
  /** Parado, puxa o lixo recolhido a esta distância. */
  puxadaEmMetros: 6,
  /** Mochila cheia a esta distância: o lixo voa para ele. É também até onde a venda o leva junto. */
  despejoEmMetros: 12,
  /** A distância para pegar nas alças. */
  agarradaEmMetros: 2.2,
  /** Empurrando, fica a esta distância à frente da pessoa. */
  adianteEmMetros: 1.5,
  /** Velocidade empurrando: vazio e cheio. */
  parteVaziaDaVelocidade: 0.85,
  parteCheiaDaVelocidade: 0.7,
  /** Carga cheia no carrinho paga esta parte a mais. */
  bonusCheio: 0.25,
  /** Segurar E sem alvo por este tempo chama o carrinho que está longe. */
  chamadaEmSegundos: 1,
  chamadaEmMetros: 20,
  /** O lixo dentro sobe em tantas alturas. */
  niveisDaCarga: 4,
} as const;
