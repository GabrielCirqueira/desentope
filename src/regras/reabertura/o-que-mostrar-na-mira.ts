// O que a mira diz diante de conserto, porta ou morador.
import { PEDIDO } from '#configuracao/pedidos/pedidos';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { finalOcupado } from '#regras/final/final-ocupado';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import {
  consertarPreco,
  consertoProximoDaqui,
  etapaDoConserto,
  podePagar,
} from '#regras/reabertura/consertos';
import { etapaDaLoja, lojaProximoDaqui } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import {
  areasFaltando,
  etapaDoPortao,
  portalProximoDaqui,
  precoDoPortao,
} from '#regras/regioes/regioes';

export type DicaDaReabertura =
  | { tipo: 'none' }
  | { tipo: 'repair'; indice: number; etapa: 'dirty' | 'need' | 'ready'; preco: number }
  | { tipo: 'shop'; indice: number; etapa: 'closed' | 'need' | 'ready'; preco: number }
  | { tipo: 'accept' }
  | {
      tipo: 'gate';
      to: IdDaRegiao;
      etapa: 'locked' | 'need' | 'ready' | 'enter';
      preco: number;
      faltando: number;
    };

const NENHUM: DicaDaReabertura = { tipo: 'none' };

function acceptable(estado: EstadoDoJogo): boolean {
  const { pedido } = estado.reabertura;
  if (pedido.etapa !== 'offered' || !pedido.mandante) return false;
  const pose = poseDoMorador(estado, pedido.mandante);
  if (!pose) return false;
  return Math.hypot(estado.jogador.x - pose.x, estado.jogador.z - pose.z) <= PEDIDO.ofertaEmMetros;
}

function consertarDica(estado: EstadoDoJogo, indice: number): DicaDaReabertura {
  const preco = consertarPreco(estado, indice);
  if (etapaDoConserto(estado, indice) === 'dirty')
    return { tipo: 'repair', indice, etapa: 'dirty', preco };
  const etapa = podePagar(estado, indice) ? 'ready' : 'need';
  return { tipo: 'repair', indice, etapa, preco };
}

function dicaDaLoja(estado: EstadoDoJogo, indice: number): DicaDaReabertura {
  const preco = dadosDe(estado).lojas[indice]?.precoEmDinheiro ?? 0;
  if (etapaDaLoja(estado, indice) === 'closed')
    return { tipo: 'shop', indice, etapa: 'closed', preco };
  const pago = estado.reabertura.lojaPaga[indice] === true;
  const etapa = pago || estado.dinheiro >= preco ? 'ready' : 'need';
  return { tipo: 'shop', indice, etapa, preco };
}

/** O que mostrar na mira: conserto, porta de loja ou pedido de morador ao alcance. */
export function pegarDicaDaReabertura(estado: EstadoDoJogo): DicaDaReabertura {
  if (pegarInteracaoProximoDaqui(estado) !== null || finalOcupado(estado)) return NENHUM;
  if (acceptable(estado)) return { tipo: 'accept' };
  const conserto = consertoProximoDaqui(estado);
  if (conserto >= 0) return consertarDica(estado, conserto);
  const loja = lojaProximoDaqui(estado);
  if (loja >= 0) return dicaDaLoja(estado, loja);
  const ate = portalProximoDaqui(estado);
  if (ate === null) return NENHUM;
  const preco = precoDoPortao(estado, ate);
  return {
    tipo: 'gate',
    to: ate,
    etapa: etapaDoPortao(estado, ate),
    preco,
    faltando: areasFaltando(estado, ate),
  };
}
