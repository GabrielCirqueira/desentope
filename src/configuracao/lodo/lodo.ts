// O lodo que cobre a praça: uma grade em que 255 é sujo e 0 é limpo. Os números vêm do
// protótipo (art/prototipos/lodo) e do tópico 84 do roadmap.

export const LODO = {
  /** Casas por lado; com 52 m, cada casa tem perto de 10 cm. */
  tamanhoDaGrade: 512,
  meters: 52,
  /** Canto da grade no mundo. */
  xDaOrigem: -26,
  zDaOrigem: -30,
  full: 255,
  /**
   * Força que limpa a casa numa passada, por área (as 8) e, por último, no resto (calçada e
   * centro). Força menor clareia em várias passadas.
   */
  espessura: [56, 118, 248, 522, 1099, 2316, 4878, 10274, 2],
  /** Nem a área mais grossa passa de umas 16 passadas. */
  fracaoDaPassadaMinima: 0.0184,
  /** O quanto a ferramenta precisa andar para dar uma passada numa casa. */
  profundidadeDaCabecaEmMetros: 0.35,
  /** Parada, a ferramenta ainda limpa: fração de uma passada por segundo. */
  aindaPassadasPorSegundo: 1.5,
  /** Borda suave do traço. */
  bordaEmMetros: 0.1,
  /** Abaixo disto a casa fica limpa de vez. */
  encaixarNoLimpoAbaixo: 14,
  /**
   * Faltando menos que esta fração numa zona, o resto sai sozinho: sem caça ao pontinho (F41).
   * Uma por zona, na ordem dos materiais. Nos lodos pesados a fração é menor, para começar por
   * eles continuar custando.
   */
  limpoAutomaticoRestante: [0.11, 0.11, 0.11, 0.11, 0.11, 0.043, 0.043, 0.043, 0.11],
  /** Níveis guardados no arquivo, além do limpo. */
  niveisSalvos: 7,
} as const;

/** As 8 áreas mais o resto da praça. */
export const ZONAS_DO_LODO = LODO.espessura.length;

/** O contador da tela: quanto vale o lodo todo e quanto vale o lixo todo. */
export const PONTOS_DA_SUJEIRA = { lodo: 600_000, lixo: 400_000 } as const;
