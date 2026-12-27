// O que o E segurado faz a cada passo.
import { PLANTIO } from '#configuracao/parque/plantio';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import { PORTAL } from '#configuracao/regioes/portoes';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import {
  aceitarPedido,
  acompanharRenda,
  atualizarPedido,
  oferecerPedido,
  vencerPedido,
} from '#regras/pedidos/pedidos';
import { atualizarAluguel } from '#regras/reabertura/aluguel-das-lojas';
import {
  consertoProximoDaqui,
  etapaDoConserto,
  podePagar,
  segurarSegundosDe,
  terminarConserto,
} from '#regras/reabertura/consertos';
import { lojaProximoDaqui, segurarLoja } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { abrirRegiao, etapaDoPortao, portalProximoDaqui } from '#regras/regioes/portoes';

/** Para o que o E segurado serve agora: conserto, porta de loja ou nada. */
function segurarAlvo(estado: EstadoDoJogo): {
  tipo: 'repair' | 'shop' | 'gate' | 'none';
  indice: number;
} {
  const conserto = consertoProximoDaqui(estado);
  if (conserto >= 0) return { tipo: 'repair', indice: conserto };
  const loja = lojaProximoDaqui(estado);
  if (loja >= 0) return { tipo: 'shop', indice: loja };
  return { tipo: 'none', indice: -1 };
}

/** O portão: segurar paga a abertura; com a região aberta, o E só entra. */
function segurarPortao(
  estado: EstadoDoJogo,
  dt: number,
  apertado: boolean,
  eventos: EventoDoJogo[],
): void {
  const ate = portalProximoDaqui(estado);
  if (ate === null) return;
  const etapa = etapaDoPortao(estado, ate);
  if (etapa === 'enter' && apertado) eventos.push({ type: 'passarPeloPortao', regiao: ate });
  if (etapa !== 'ready') {
    estado.reabertura.seguradaEmSegundos = 0;
    return;
  }
  estado.reabertura.seguradaEmSegundos += dt;
  if (estado.reabertura.seguradaEmSegundos < PORTAL.seguradaEmSegundos) return;
  estado.reabertura.seguradaEmSegundos = 0;
  abrirRegiao(estado, ate, eventos);
}

/** As batidas no ritmo: a pá na terra ou a peça que encaixa. */
function batida(plantio: boolean, antes: number, depois: number, eventos: EventoDoJogo[]): void {
  for (const lugar of plantio ? PLANTIO.batidaEmSegundos : CONSERTO.encaixeEmSegundos) {
    if (antes < lugar && depois >= lugar)
      eventos.push({ type: plantio ? 'plantioBatida' : 'pecaEncaixada' });
  }
}

function segurarConserto(
  estado: EstadoDoJogo,
  indice: number,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  const reabertura = estado.reabertura;
  const pronto = etapaDoConserto(estado, indice) === 'ready' && podePagar(estado, indice);
  if (!pronto) {
    reabertura.seguradaEmSegundos = 0;
    return;
  }
  const antes = reabertura.seguradaEmSegundos;
  reabertura.seguradaEmSegundos += dt;
  const plantio = dadosDe(estado).consertos[indice]?.plant === true;
  batida(plantio, antes, reabertura.seguradaEmSegundos, eventos);
  if (reabertura.seguradaEmSegundos < segurarSegundosDe(estado, indice)) return;
  reabertura.seguradaEmSegundos = 0;
  terminarConserto(estado, indice, eventos);
}

/** Único lugar da reabertura que muda o estado a cada passo. `segurarE`: a tecla E está segurada. */
export function atualizarReabertura(
  estado: EstadoDoJogo,
  segurarE: boolean,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const reabertura = estado.reabertura;
  const apertado = segurarE && !reabertura.segurado;
  reabertura.segurado = segurarE;
  acompanharRenda(estado, dtEmSegundos);
  reabertura.festaEmSegundos = Math.max(0, (reabertura.festaEmSegundos ?? 0) - dtEmSegundos);
  atualizarAluguel(estado, dtEmSegundos, eventos);
  oferecerPedido(estado, eventos);
  vencerPedido(estado);
  // Diante da caçamba, da barraca ou da prateleira o E é deles.
  const livre = pegarInteracaoProximoDaqui(estado) === null;
  if (livre && (segurarE || apertado)) {
    const portao = portalProximoDaqui(estado);
    if (portao !== null) {
      segurarPortao(estado, dtEmSegundos, apertado, eventos);
      reabertura.tipoDaSegurada = 'gate';
      atualizarPedido(estado, eventos);
      return;
    }
  }
  const alvo = livre && segurarE ? segurarAlvo(estado) : { tipo: 'none' as const, indice: -1 };
  if (apertado && livre) aceitarPedido(estado, eventos);
  if (alvo.tipo !== reabertura.tipoDaSegurada || alvo.indice !== reabertura.indiceDaSegurada) {
    reabertura.seguradaEmSegundos = 0;
    reabertura.tipoDaSegurada = alvo.tipo;
    reabertura.indiceDaSegurada = alvo.indice;
  }
  if (alvo.tipo === 'repair') segurarConserto(estado, alvo.indice, dtEmSegundos, eventos);
  if (alvo.tipo === 'shop') segurarLoja(estado, alvo.indice, dtEmSegundos, eventos);
  atualizarPedido(estado, eventos);
}
