// Onde a pessoa precisa estar para usar cada ponto. É o nó `stand` de cada modelo, já com a
// posição e o giro dele no mapa da praça; um teste confere. Ficam de frente para a praça baixa.
export const INTERACTIONS = {
  // O raio conta do centro do modelo, já com a meia largura dele: chegar por qualquer lado basta.
  dumpster: { x: 0, z: 13.7, radiusMeters: 3.4 },
  // A segunda caçamba, na calçada do norte.
  dumpsterNorth: { x: -4, z: -23.7, radiusMeters: 3.4 },
  shop: { x: -10, z: 14, radiusMeters: 2.8 },
  shelf: { x: 10, z: 14.5, radiusMeters: 2.8 },
} as const;

/** Nas regiões de fora, o ponto de uso nasce da estação do mapa: a pessoa fica a esta distância dela. */
export const STATION_USE = {
  standMeters: 1.5,
  dumpsterRadiusMeters: 3.4,
  shopRadiusMeters: 2.8,
} as const;

/** A mira: o que a pessoa quer usar quando segura o botão. */
export const AIM = {
  /** A dica de um alvo aparece a tantas vezes o alcance. */
  hintReachShare: 2,
  reachMeters: 2.6,
  /** O alvo mirado só se destaca mais perto que isto. */
  outlineMeters: 2.5,
  coneDegrees: 12,
  /** O aviso de longe só vale bem no meio da mira. */
  farConeDegrees: 5,
  /** A mira precisa ficar este tempo no alvo para puxar: passar os olhos não troca de ação. */
  dwellSeconds: 0.12,
  /** Segurando o botão, o alvo fica preso até a mira virar mais que isto. */
  lockDegrees: 35,
  /** Quanto o alvo atual ganha na nota, para a mira não pular entre dois. */
  currentBonus: 0.25,
  /** Peso da distância na nota, contra o do ângulo. */
  distanceWeight: 0.5,
  /** Quanto a cor da instância mirada é multiplicada. Contorno em tela cheia custaria caro sem placa. */
  highlightBrightness: 1.7,
  /** Altura do ponto mirado sobre o chão do alvo, por tipo. */
  centerHeightMeters: { loose: 0.1, pile: 0.6, big: 0.6, dirt: 0.05, drain: 0.05 },
} as const;

/** A prateleira dos raros. */
export const SHELF = {
  nicheWidthMeters: 0.4,
  nicheHeightMeters: 0.43,
  silhouetteColor: 0x2b2b33,
  /** Longe disto, os 24 raros da prateleira nem são desenhados (somam uns 17 mil triângulos). */
  drawDistanceMeters: 12,
  /** No nível Leve: os raros só aparecem ao chegar na prateleira (F42). */
  lightDrawDistanceMeters: 6,
} as const;

export const SALE_VIEW = {
  /** Peças no ar ao mesmo tempo, por material. Vindo mais, voam só estas. */
  maxPieces: 24,
  /** De onde saem, a partir dos olhos: abaixo e à frente, na altura da mochila. */
  fromMeters: { down: 0.75, ahead: 0.35, side: 0.3 },
  arcMeters: 0.9,
  scatterMeters: { x: 1.1, z: 0.45 },
  pieceScale: 0.5,
  wobbleRadians: 0.02,
  wobblesPerSecond: 7,
  /** A balança da caçamba continua tremendo este tempo depois da última peça. */
  settleSeconds: 0.4,
  needleRadians: 1,
  displayUpdateSeconds: 0.1,
  display: { widthMeters: 0.5, heightMeters: 0.24, pixelWidth: 128, pixelHeight: 64 },
  displayBackground: '#23262b',
  displayText: '#f5b52e',
  /** Meia tampa, na borda de trás, do lado que não tem o visor. */
  lid: {
    size: { x: 1.5, y: 0.06, z: 1.62 },
    ribMeters: 0.07,
    hinge: { x: -0.76, y: 1.36, z: -0.8 },
    openRadians: 1.75,
    fallSeconds: 0.16,
    bounceRadians: 0.12,
    bounceSeconds: 0.22,
    /** Depois de bater, fica fechada um pouco e abre devagar. */
    restSeconds: 1.1,
    openSeconds: 0.7,
  },
} as const;

/** O carrinho da feira (lote 10, tópico 187): empurrado, enche direto, vira na caçamba. */
export const CART = {
  /** Cabe tantas mochilas. */
  backpacks: 4,
  /** Parado, puxa o lixo recolhido a esta distância. */
  pullMeters: 6,
  /** A distância para pegar nas alças. */
  grabMeters: 2.2,
  /** Empurrando, fica a esta distância à frente da pessoa. */
  aheadMeters: 1.5,
  /** Velocidade empurrando: vazio e cheio. */
  speedEmptyShare: 0.85,
  speedFullShare: 0.7,
  /** Carga cheia no carrinho paga esta parte a mais. */
  fullBonus: 0.25,
  /** Segurar E sem alvo por este tempo chama o carrinho que está longe. */
  recallSeconds: 1,
  recallMeters: 20,
  /** O lixo dentro sobe em tantas alturas. */
  loadLevels: 4,
} as const;
