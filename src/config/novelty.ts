// Os primeiros 15 minutos (F23, tópico 177): as novidades, na ordem em que aparecem. Cada uma é
// anunciada por uma dica, nunca antes da hora dela nem perto demais da anterior. Nada é travado:
// quem fizer antes, fez.
export const NOVELTIES = [
  { id: 'wipe', fromSeconds: 0 },
  { id: 'sell', fromSeconds: 45 },
  { id: 'rake', fromSeconds: 150 },
  { id: 'cida', fromSeconds: 240 },
  { id: 'request', fromSeconds: 300 },
  { id: 'repair', fromSeconds: 390 },
  { id: 'hook', fromSeconds: 510 },
  { id: 'area', fromSeconds: 600 },
  { id: 'shop', fromSeconds: 750 },
] as const;

export type NoveltyId = (typeof NOVELTIES)[number]['id'];

export const NOVELTY = {
  gapSeconds: 60,
  /** A dica de cada novidade fica este tempo, se não for feita antes. */
  hintSeconds: 20,
  /** Uma partida aberta depois disto já passou da fase de aprender. */
  learningSeconds: 1200,
  /** O primeiro pedido vem de quem está perto. */
  firstRequestMeters: 15,
} as const;
