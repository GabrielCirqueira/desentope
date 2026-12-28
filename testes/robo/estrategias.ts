// Em que ordem o robô compra as melhorias.

import { IDS_DA_MELHORIA, type IdDaMelhoria } from '#configuracao/comercio/melhorias';
import { limiteDaMelhoria, pegarCustoDaMelhoria, podeComprar } from '#regras/comercio/melhorias';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** Devolve a melhoria a comprar agora, ou null para esperar. */
export type Strategy = (estado: EstadoDoJogo) => IdDaMelhoria | null;

/** Uma ida à caçamba, na partida longa do navegador. */
export const VIAGEM_EM_SEGUNDOS = 14;

/** Junta para a próxima mais barata, como quem segue o aviso da tela. */
export const comprarBem: Strategy = (estado) => {
  const aberto = IDS_DA_MELHORIA.filter((id) => estado.niveis[id] < limiteDaMelhoria(estado, id));
  aberto.sort(
    (a, b) =>
      pegarCustoDaMelhoria(a, estado.niveis[a], estado.versaoDoMapa) -
      pegarCustoDaMelhoria(b, estado.niveis[b], estado.versaoDoMapa),
  );
  const proximo = aberto[0];
  return proximo && podeComprar(estado, proximo) ? proximo : null;
};

/** Compra na hora uma melhoria sorteada entre as que o dinheiro cobre. */
export function comprarNoSorteio(semente: number): Strategy {
  let valor = semente;
  return (estado) => {
    const pagavel = IDS_DA_MELHORIA.filter((id) => podeComprar(estado, id));
    // Gerador congruente: mesma semente, mesma partida.
    valor = (valor * 48_271) % 2_147_483_647;
    return pagavel[valor % Math.max(pagavel.length, 1)] ?? null;
  };
}
