// Como os moradores e os bichos aparecem na praça (lote 9, tópicos 169 e 171).
export const RESIDENTS_VIEW = {
  /** Braços e pernas balançam neste ritmo e até este ângulo enquanto andam. */
  swingHertz: 1.8,
  swingRadians: 0.6,
  /** Quem espera respira: sobe e desce de leve. */
  idleBobMeters: 0.012,
  idleBobHertz: 0.5,
  /** Caramelo anda atrás do Léo a esta distância depois de achado. */
  dogFollowMeters: 1.1,
  /** O gato dorme no canto; aparece depois do primeiro conserto. */
  catSpot: { x: -15.5, z: 9.5, rotationY: 2.2 },
} as const;
