// O lodo que cobre a praça: uma grade em que 255 é sujo e 0 é limpo. Os números vêm do
// protótipo (art/prototipos/lodo) e do tópico 84 do roadmap.

export const SLUDGE = {
  /** Casas por lado; com 52 m, cada casa tem perto de 10 cm. */
  gridSize: 512,
  meters: 52,
  /** Canto da grade no mundo. */
  originX: -26,
  originZ: -30,
  full: 255,
  /**
   * Força que limpa a casa numa passada, por área (as 8) e, por último, no resto (calçada e
   * centro). Força menor clareia em várias passadas.
   */
  thickness: [56, 118, 248, 522, 1099, 2316, 4878, 10274, 2],
  /** Nem a área mais grossa passa de umas 16 passadas. */
  minPassFraction: 0.0184,
  /** O quanto a ferramenta precisa andar para dar uma passada numa casa. */
  headDepthMeters: 0.35,
  /** Parada, a ferramenta ainda limpa: fração de uma passada por segundo. */
  stillPassesPerSecond: 1.5,
  /** Borda suave do traço. */
  edgeMeters: 0.1,
  /** Abaixo disto a casa fica limpa de vez. */
  snapToCleanBelow: 14,
  /**
   * Faltando menos que esta fração numa zona, o resto sai sozinho: sem caça ao pontinho (F41).
   * Uma por zona, na ordem dos materiais. Nos lodos pesados a fração é menor, para começar por
   * eles continuar custando.
   */
  autoCleanLeft: [0.11, 0.11, 0.11, 0.11, 0.11, 0.043, 0.043, 0.043, 0.11],
  /** Níveis guardados no arquivo, além do limpo. */
  savedLevels: 7,
} as const;

/** As 8 áreas mais o resto da praça. */
export const SLUDGE_ZONES = SLUDGE.thickness.length;

/** O contador da tela: quanto vale o lodo todo e quanto vale o lixo todo. */
export const DIRT_POINTS = { sludge: 600_000, trash: 400_000 } as const;
