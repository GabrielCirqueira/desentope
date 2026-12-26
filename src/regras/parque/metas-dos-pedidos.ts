// Os pedidos do parque: a árvore, os móveis e o escorregador.

import type { RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { podePagar } from '#regras/reabertura/consertos';
import { ehLimpoEmVolta } from '#regras/reabertura/limpo-em-volta';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export const ID_DO_DESLIZE = 'slide-1';

export interface Lugar {
  x: number;
  z: number;
}

type PodeLimpar = (x: number, z: number, raio: number) => boolean;

/** Um conserto por fazer que a pessoa consegue limpar e pagar. */
function montavel(estado: EstadoDoJogo, indice: number, podeLimpar: PodeLimpar): boolean {
  const regras = dadosDe(estado).consertos[indice];
  if (!regras || estado.reabertura.consertado[indice] === true) return false;
  return podePagar(estado, indice) && podeLimpar(regras.x, regras.z, CONSERTO.raioLimpoEmMetros);
}

/** A árvore por plantar mais perto da Dona Cida. */
export function arvoreDaSombra(estado: EstadoDoJogo, podeLimpar: PodeLimpar): Lugar | null {
  const cida = poseDoMorador(estado, 'cida') ?? estado.jogador;
  const longe = (ponto: Lugar) => Math.hypot(ponto.x - cida.x, ponto.z - cida.z);
  const arvores = dadosDe(estado).consertos.filter(
    (regras, indice) =>
      regras.idDoLugar?.startsWith('tree') && montavel(estado, indice, podeLimpar),
  );
  return [...arvores].sort((a, b) => longe(a) - longe(b))[0] ?? null;
}

export function deslizarPonto(estado: EstadoDoJogo, podeLimpar: PodeLimpar): Lugar | null {
  const indice = dadosDe(estado).consertos.findIndex(
    (regras) => regras.idDoLugar === ID_DO_DESLIZE,
  );
  return montavel(estado, indice, podeLimpar) ? (dadosDe(estado).consertos[indice] ?? null) : null;
}

/** O primeiro móvel marcado que ainda está sujo. */
export function lugarSujo(estado: EstadoDoJogo, regras: RegrasDoPedido): Lugar | null {
  const lugar = regras.lugares?.find(([x, z]) => !ehLimpoEmVolta(estado, x, z, regras.quantia));
  return lugar ? { x: lugar[0], z: lugar[1] } : null;
}

/** Há o que lavar, e tudo o que está sujo a pessoa consegue lavar. */
export function podeLavarLugares(
  estado: EstadoDoJogo,
  regras: RegrasDoPedido,
  podeLimpar: PodeLimpar,
): boolean {
  if (lugarSujo(estado, regras) === null) return false;
  return (regras.lugares ?? []).every(([x, z]) => podeLimpar(x, z, regras.quantia));
}

/** A árvore marcada foi plantada? */
export function arvorePlantada(estado: EstadoDoJogo): boolean {
  const { xDoPonto, zDoPonto } = estado.reabertura.pedido;
  const indice = dadosDe(estado).consertos.findIndex((r) => r.x === xDoPonto && r.z === zDoPonto);
  return estado.reabertura.consertado[indice] === true;
}
