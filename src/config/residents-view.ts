// Como os moradores e os bichos aparecem na praça (lote 9, tópicos 169 e 171).
export const RESIDENTS_VIEW = {
  /** Braços e pernas balançam neste ritmo e até este ângulo enquanto andam. */
  swingHertz: 1.8,
  swingRadians: 0.6,
  /** Quem espera respira: sobe e desce de leve. */
  idleBobMeters: 0.012,
  idleBobHertz: 0.5,
  /** Fora da praça, quem espera parado e senta (tópico 194): quanto desce, e quem faz isso. */
  sitDropMeters: 0.4,
  sitters: ['jorge', 'cida'] as readonly string[],
  /** Caramelo anda atrás do Léo a esta distância depois de achado. */
  dogFollowMeters: 1.1,
  /** O gato dorme no canto; aparece depois do primeiro conserto. */
  catSpot: { x: -15.5, z: 9.5, rotationY: 2.2 },
  /** O sinal amarelo sobre quem tem um pedido para a pessoa. */
  marker: {
    heightMeters: 2.2,
    sizeMeters: 0.16,
    bobMeters: 0.08,
    bobHertz: 1.2,
    spinRadiansPerSecond: 2,
    color: 0xffc629,
  },
} as const;
