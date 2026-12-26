// Luz fixa do lote 1: fim de tarde com céu encoberto. O clima que muda é o tópico 33.
export const ILUMINACAO = {
  corDoCeu: 0xaebfcc,
  corDoTerreno: 0x6b6458,
  intensidadeDoAmbiente: 1.7,
  corDoSol: 0xfff0d8,
  intensidadeDoSol: 2.2,
  posicaoDoSol: { x: -22, y: 34, z: 20 },
  tamanhoDoMapaDaSombra: 2048,
  meiaSombraEmMetros: 40,
  /** Quanto a água precisa descer para a sombra ser refeita. */
  atualizacaoDaSombraEmMetros: 0.05,
  neblinaPertoEmMetros: 60,
  neblinaLongeEmMetros: 170,
} as const;
