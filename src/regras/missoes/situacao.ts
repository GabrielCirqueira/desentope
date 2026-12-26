// Em que pé está um conserto, uma barraca, uma muda ou um brinquedo, pelas regras do próprio jogo.
import type { PrisaoDaMissao, SituacaoDaMissao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import {
  consertarPreco,
  etapaDoConserto,
  pagaAdubo,
  podePagar,
} from '#regras/reabertura/consertos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

function qualSituacao(estado: EstadoDoJogo, indice: number): SituacaoDaMissao {
  const etapa = etapaDoConserto(estado, indice);
  if (etapa === 'done') return 'feita';
  if (etapa === 'dirty') return 'sujo';
  return podePagar(estado, indice) ? 'pronta' : 'semDinheiro';
}

export function situacaoDoConserto(
  estado: EstadoDoJogo,
  indice: number,
  prisao: PrisaoDaMissao | null,
) {
  const regra = dadosDe(estado).consertos[indice];
  return {
    situacao: prisao ? ('presa' as const) : qualSituacao(estado, indice),
    preco: { valor: consertarPreco(estado, indice), emAdubo: pagaAdubo(estado, indice) },
    prisao,
    x: regra?.x ?? 0,
    z: regra?.z ?? 0,
  };
}
