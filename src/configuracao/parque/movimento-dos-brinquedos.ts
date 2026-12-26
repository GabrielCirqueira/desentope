// Como se anda em cada brinquedo do parque (F34, tópico 193). Posições nas medidas do modelo:
// x de lado, y do chão para cima, z para a frente.
export const MOVIMENTO_DO_BRINQUEDO = {
  swing: {
    id: 'swing-1',
    radianos: 0.436,
    periodoEmSegundos: 2.4,
    /** A barra de cima, o comprimento da corda e os olhos acima do assento. */
    pivoEmMetros: 2.3,
    cordaEmMetros: 1.7,
    olhoEmMetros: 0.65,
    xDoAssento: -0.6,
  },
  seesaw: {
    id: 'seesaw-1',
    /** Sobe e desce 0,5 m: uma ida a cada 1,2 s. */
    golpeEmMetros: 0.25,
    periodoEmSegundos: 2.4,
    olhoEmMetros: 1.5,
    xDoAssento: 1.25,
    /** O Léo vem para a outra ponta se o coreto estiver a esta distância. */
    parceiroEmMetros: 15,
    assentoDoParceiroEmMetros: 0.25,
  },
  slide: {
    id: 'slide-1',
    subidaEmSegundos: 1,
    paraBaixoEmSegundos: 1.2,
    /** Os olhos ao subir a escada, no alto e na ponta da rampa: [z, y]. */
    escada: [-2, 1.6],
    topoDaEscada: [-1.7, 2.9],
    topo: [-0.6, 2.85],
    fim: [1.7, 1.35],
    /** Onde a pessoa sai e com que embalo. */
    metrosParaSair: 2.4,
    sairMetrosPorSegundo: 3.5,
  },
  /** Quanto a vista inclina junto com o balanço. */
  parteDaInclinacao: 0.3,
  inclinacaoDaGangorraEmRadianos: -0.18,
  /** Subindo se olha a escada; descendo, a rampa. */
  inclinacaoDoDeslizeEmRadianos: { subida: -0.45, paraBaixo: -0.65 },
} as const;
