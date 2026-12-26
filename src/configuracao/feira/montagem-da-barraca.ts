// A montagem da barraca em etapas (F27, tópico 188). Alturas em metros, a contar do chão.
export const MONTAGEM_DA_BARRACA = {
  segundos: 1.6,
  /** O corte sobe: os pés, o tampo e a lona, cada um até o seu momento e a sua altura. */
  passos: [
    { fimEmSegundos: 0.45, corteEmMetros: 0.75 },
    { fimEmSegundos: 0.8, corteEmMetros: 1.15 },
    { fimEmSegundos: 1.3, corteEmMetros: 2.6 },
  ],
  /** A lona estica e volta. */
  esticar: { inicioEmSegundos: 1, fimEmSegundos: 1.3, parte: 0.08 },
  /** A mercadoria cai no tampo nos últimos 0,3 s. */
  mercadorias: {
    inicioEmSegundos: 1.3,
    quedaEmMetros: 0.3,
    quantidade: 7,
    raioEmMetros: 0.1,
    espalhamentoEmMetros: 0.5,
    /** A altura do tampo, em partes da altura da barraca. */
    parteDoTopo: 0.42,
    cores: { 'stall-fruit': 0xd8322a, 'stall-fish': 0x8fb8d0, 'stall-pastel': 0xf2c14e },
  },
  /** Acima de qualquer barraca: nada é cortado. */
  abertoEmMetros: 100,
  /** As marteladas, em segundos depois de começar. */
  /** Cada uma no instante em que a etapa encaixa. */
  marretaEmSegundos: [0.45, 0.8, 1.3],
} as const;

/** O ponteiro da balança ao lado da barraca. */
export const PONTEIRO_DA_ESCALA = { radianos: 0.35, hertz: 2.3 } as const;
