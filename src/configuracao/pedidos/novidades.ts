// Os primeiros 15 minutos: as novidades, na ordem em que aparecem. Cada uma é
// anunciada por uma dica, nunca antes da hora dela nem perto demais da anterior. Nada é travado:
// quem fizer antes, fez.
export const NOVIDADES = [
  { id: 'wipe', inicioEmSegundos: 0 },
  { id: 'sell', inicioEmSegundos: 45 },
  { id: 'rake', inicioEmSegundos: 150 },
  { id: 'cida', inicioEmSegundos: 240 },
  { id: 'request', inicioEmSegundos: 300 },
  { id: 'repair', inicioEmSegundos: 390 },
  { id: 'hook', inicioEmSegundos: 510 },
  { id: 'area', inicioEmSegundos: 600 },
  { id: 'shop', inicioEmSegundos: 750 },
] as const;

/** Na partida nova o gancho sai dos primeiros minutos; o pegador e a pá entram quando liberam. */
export const NOVIDADES_DA_FASE = [
  ...NOVIDADES.slice(0, 6),
  { id: 'grabber', inicioEmSegundos: 510 },
  { id: 'area', inicioEmSegundos: 600 },
  { id: 'shop', inicioEmSegundos: 750 },
  { id: 'shovel', inicioEmSegundos: 810 },
] as const;

export type IdDaNovidade = (typeof NOVIDADES | typeof NOVIDADES_DA_FASE)[number]['id'];

export const NOVIDADE = {
  vaoEmSegundos: 60,
  /** A dica de cada novidade fica este tempo, se não for feita antes. */
  dicaEmSegundos: 20,
  /** Uma partida aberta depois disto já passou da fase de aprender. */
  aprendizadoEmSegundos: 1200,
  /** O primeiro pedido vem de quem está perto. */
  primeiroPedidoEmMetros: 15,
} as const;
