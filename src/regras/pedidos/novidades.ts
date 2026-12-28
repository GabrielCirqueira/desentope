// A fila das novidades: uma de cada vez, na ordem da tabela, com folga entre elas.
import {
  type IdDaNovidade,
  NOVIDADE,
  NOVIDADES,
  NOVIDADES_DA_FASE,
} from '#configuracao/pedidos/novidades';
import { estaLiberada } from '#regras/ferramentas/comum/posse-e-troca';
import { chegouDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import {
  PRECO_DO_CONSERTO_EM_DINHEIRO,
  PRECO_DO_RASTELO_EM_DINHEIRO,
} from '#regras/pedidos/precos-das-novidades';
import { etapaDaLoja } from '#regras/reabertura/lojas';

export interface EstadoDaNovidade {
  /** Quantas já foram anunciadas, e quando foi a última. */
  quantidade: number;
  instanteEmSegundos: number;
}

/** A pessoa já fez, ou já viu: a dica não tem o que ensinar. */
const JA_SABE: Record<IdDaNovidade, (estado: EstadoDoJogo) => boolean> = {
  wipe: (s) => s.done.wipe === true,
  sell: (s) => s.done.sell === true,
  rake: (s) => (s.ferramentas.niveis.rake ?? 0) > 0,
  cida: () => false,
  request: (s) => s.reabertura.pedidosProntos > 0 || s.reabertura.pedido.etapa === 'accepted',
  repair: (s) => s.reabertura.consertado.some(Boolean),
  hook: (s) => (s.ferramentas.niveis.hook ?? 0) > 0,
  grabber: (s) => (s.ferramentas.niveis.grabber ?? 0) > 0,
  shovel: (s) => (s.ferramentas.niveis.shovel ?? 0) > 0,
  area: () => false,
  shop: (s) => s.reabertura.shopOpen.some(Boolean),
};

/** Há o que anunciar? */
const TEM_O_QUE_ANUNCIAR: Record<IdDaNovidade, (estado: EstadoDoJogo) => boolean> = {
  wipe: () => true,
  sell: (s) => s.backpack.some((quantidade) => (quantidade ?? 0) > 0),
  rake: (s) => s.dinheiro >= PRECO_DO_RASTELO_EM_DINHEIRO,
  cida: (s) => chegouDoMorador(s, 'cida'),
  request: (s) => s.reabertura.pedido.etapa !== 'none',
  repair: (s) => s.dinheiro >= PRECO_DO_CONSERTO_EM_DINHEIRO,
  hook: () => true,
  grabber: (s) => estaLiberada(s, 'grabber'),
  shovel: (s) => estaLiberada(s, 'shovel'),
  area: (s) => s.areas[0]?.done === true,
  shop: (s) => etapaDaLoja(s, 0) === 'freed',
};

const novidadesDe = (estado: EstadoDoJogo) =>
  estado.versaoDoMapa >= 2 ? NOVIDADES_DA_FASE : NOVIDADES;

export function atualizarNovidade(estado: EstadoDoJogo): void {
  const { novidade } = estado;
  if (estado.regiao !== 'plaza' || estado.segundosJogados > NOVIDADE.aprendizadoEmSegundos) return;
  const proximo = novidadesDe(estado)[novidade.quantidade];
  if (!proximo) return;
  const espera =
    novidade.quantidade === 0 ? 0 : novidade.instanteEmSegundos + NOVIDADE.vaoEmSegundos;
  if (
    estado.segundosJogados < Math.max(proximo.inicioEmSegundos, espera) ||
    !TEM_O_QUE_ANUNCIAR[proximo.id](estado)
  )
    return;
  novidade.quantidade += 1;
  novidade.instanteEmSegundos = estado.segundosJogados;
}

/** A novidade que ainda pede a dica, ou nada. */
export function novidadeFresca(estado: EstadoDoJogo): IdDaNovidade | null {
  const ultimo = novidadesDe(estado)[estado.novidade.quantidade - 1];
  if (
    !ultimo ||
    estado.segundosJogados - estado.novidade.instanteEmSegundos > NOVIDADE.dicaEmSegundos
  )
    return null;
  return JA_SABE[ultimo.id](estado) ? null : ultimo.id;
}
