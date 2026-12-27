// O ralo liberado, o ralo abrindo e a água baixando.
export const DESENHO_DO_RALO = {
  /** A água da praça desce um degrau por ralo aberto, à vista, neste tempo. */
  passoEmMetros: 0.05,
  quedaEmSegundos: 6,
  /** Diferença maior que isto é partida trocada: a água vai direto. */
  encaixeEmMetros: 0.08,
  farol: {
    cor: 0x2aa6d6,
    anelInternoEmMetros: 0.92,
    anelExternoEmMetros: 1,
    raioDoFachoEmMetros: 0.3,
    alturaDoFachoEmMetros: 3,
    /** De perto o facho some, para não tapar a grade: fica só o anel. */
    fachoApagaEmMetros: 4,
    /** Acima da água, para as ondas não passarem por cima. */
    elevacaoEmMetros: 0.06,
    pulsosPorSegundo: 0.9,
    opacidade: 0.3,
    opacidadeDoPulso: 0.12,
    /** Daqui para dentro se ouve a água presa. */
    escutaEmMetros: 12,
  },
  grelha: {
    viradaEmSegundos: 1,
    viradaEmRadianos: Math.PI / 2,
    /** Depois de girar, sobe e encolhe até sumir. */
    saidaEmSegundos: 0.8,
    alturaDaSaidaEmMetros: 0.9,
  },
  /** A cada tranco a grade sobe mais este tanto e entorta mais, até sair. */
  tranco: { alturaEmMetros: 0.1, tortaEmRadianos: 0.12 },
  redemoinho: {
    segundos: 4,
    pecas: 70,
    raioEmMetros: 2.4,
    voltasPorSegundo: 0.8,
    sizeMeters: 0.08,
    corDaEspuma: 0xf4fbff,
    coresDaFolha: [0xb5802c, 0x6f8f2e, 0x8a5a22],
    /** Uma peça em cada tantas é folha; o resto é espuma. */
    intervaloDaFolha: 3,
  },
} as const;
