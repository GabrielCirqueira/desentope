// Quanto vale uma mochila cheia do material da vez: o teto do raro e do pedido.
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { valorDaPeca } from '#regras/comercio/venda';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** O material mais valioso na mochila; com ela vazia, o da primeira área por limpar. */
function materialDaVez(estado: EstadoDoJogo): number {
  let indice = -1;
  for (const [i, quantidade] of estado.backpack.entries()) if (quantidade > 0) indice = i;
  if (indice >= 0) return indice;
  const porLimpar = estado.areas.findIndex((area) => !area.done);
  return porLimpar >= 0 ? porLimpar : estado.areas.length - 1;
}

export const valorDaMochilaCheia = (estado: EstadoDoJogo): number =>
  Math.round(pegarNumerosDe(estado).capacidade * valorDaPeca(estado, materialDaVez(estado)));
