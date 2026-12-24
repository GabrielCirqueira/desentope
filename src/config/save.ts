export const SAVE = {
  /**
   * TODO(tópico 58): o estado novo (alvos, áreas) ainda não entra no arquivo. Salvar fica desligado
   * até lá, para não gravar partida pela metade.
   */
  enabled: false,
  minSecondsBetweenSaves: 1,
} as const;
