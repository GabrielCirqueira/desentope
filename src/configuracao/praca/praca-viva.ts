// A praça viva (lote 9, tópicos 165, 167 e 176): jato da fonte, pipoca, poste aceso, luz da vitrine,
// papel colorido e bandeirinhas. Tudo desenhado de uma vez, sem partícula nova.
export const VIDA_DA_PRACA = {
  fountain: {
    pingos: 24,
    alturaDoJatoEmMetros: 2.6,
    raioDoJatoEmMetros: 0.25,
    raioDaQuedaEmMetros: 0.07,
    espalhamentoDaQuedaEmMetros: 0.9,
    quedaEmSegundos: 1.4,
    alturaDaBaseEmMetros: 0.9,
    cor: 0xbfe8ff,
  },
  pipoca: {
    pecas: 14,
    pulinhoEmMetros: 0.35,
    pulinhoEmSegundos: 0.7,
    sizeMeters: 0.06,
    alturaEmMetros: 1.5,
    cor: 0xfff3c4,
  },
  lampada: { alturaDoBrilhoEmMetros: 3.3, raioDoBrilhoEmMetros: 0.32, cor: 0xffd36b },
  janela: {
    larguraEmMetros: 2.2,
    alturaEmMetros: 1.3,
    alturaDoCentroEmMetros: 1.5,
    paraFrenteEmMetros: 0.12,
    opacidade: 0.35,
    cor: 0xffc766,
  },
  papelColorido: {
    pecas: 60,
    segundos: 3,
    festaEmSegundos: 10,
    pecasDaFesta: 120,
    quedaEmMetros: 4,
    espalhamentoEmMetros: 2.5,
    sizeMeters: 0.18,
    cores: [0xff5a4d, 0xffc629, 0x2f6fe4, 0x4cc36b, 0xf5f0e0],
  },
  bandeirinhas: {
    marcas: 24,
    alturaEmMetros: 4.6,
    caimentoEmMetros: 0.6,
    /** Os fios: o da rua e dois em volta da fonte, onde é a festa. */
    linhas: [
      { x: 0, z: 24.8, vaoEmMetros: 34 },
      { x: 15.5, z: 7.5, vaoEmMetros: 12 },
      { x: 15.5, z: 15.5, vaoEmMetros: 12 },
    ],
    corDoCordao: 0x4a3a2a,
    marcaEmMetros: 0.45,
    cores: [0xff5a4d, 0xffc629, 0x2f6fe4, 0x4cc36b],
  },
  /** O vapor do café na mesa consertada (tópico 165). */
  cafe: {
    baforadas: 10,
    subidaEmMetros: 0.8,
    subidaEmSegundos: 2.2,
    sizeMeters: 0.07,
    alturaEmMetros: 0.95,
    passeioEmMetros: 0.06,
    opacidade: 0.5,
    cor: 0xf2f2f2,
  },
  /** A árvore do canteiro cresce em 1,5 s. */
  muda: { crescimentoEmSegundos: 1.5, parteInicial: 0.2, escalaCheia: 0.85, baseEmMetros: 0.35 },
  /** O carro que passa pelo ponto de ônibus consertado. */
  carro: {
    intervaloEmSegundos: 240,
    direcaoEmSegundos: 7,
    pistaEmMetros: -4.6,
    deX: 23,
    paraX: -23,
  },
  /** O cheiro da pipoca no ar. */
  cheiro: {
    baforadas: 6,
    subidaEmMetros: 1.1,
    subidaEmSegundos: 2.6,
    sizeMeters: 0.09,
    alturaEmMetros: 2.1,
    passeioEmMetros: 0.2,
    opacidade: 0.28,
    cor: 0xffe9b0,
  },
} as const;
