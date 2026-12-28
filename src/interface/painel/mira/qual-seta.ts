// Qual seta aparece: sempre uma só. A da caçamba, com a mochila cheia, vem antes; depois o que falta
// numa área quase limpa, o pedido com prêmio,
// a barraca com ferramenta nova, o pedido da vez e a missão marcada.
import { PEDIDOS } from '#configuracao/pedidos/pedidos';
import { temFerramentaParaBuscar } from '#regras/ferramentas/comum/novidades-da-barraca';
import { idDaMissao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pontoDoPedido } from '#regras/pedidos/ponto-do-pedido';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

interface Ponto {
  readonly x: number;
  readonly z: number;
}

export interface EscolhaDaSeta {
  tipo: 'pedido' | 'missao' | 'resto' | 'barraca';
  ponto: Ponto;
}

/** O prêmio ainda vale o dobro: correr atrás dele vem antes da missão. */
function temTempo({ reabertura: { pedido }, segundosJogados }: EstadoDoJogo): boolean {
  const bonus = PEDIDOS[pedido.regra]?.bonusEmSegundos ?? 0;
  return pedido.etapa === 'accepted' && segundosJogados - pedido.aceitoEmSegundos < bonus;
}

/** Ferramenta nova que o dinheiro já cobre, sem nada marcado pela pessoa: a barraca. */
function barracaComNovidade(estado: EstadoDoJogo): Ponto | null {
  if (estado.missoes.marcada !== null || !temFerramentaParaBuscar(estado)) return null;
  return dadosDe(estado).postos.find((posto) => posto.tipo === 'shop') ?? null;
}

/** A pessoa marcou no caderno outra missão, que não é a da área quase limpa. */
function marcouOutra({ missoes, regiao, resto }: EstadoDoJogo): boolean {
  if (missoes.marcada === null) return false;
  return missoes.marcada !== idDaMissao('chapter', regiao, resto.area);
}

export function escolherSeta(estado: EstadoDoJogo, comCacamba: boolean): EscolhaDaSeta | null {
  if (comCacamba) return null;
  const pedido = pontoDoPedido(estado);
  const { ponto: missao } = estado.missoes;
  const { ponto: resto } = estado.resto;
  // Falta pouco para fechar a área: nada tira a pessoa de lá, a não ser a escolha dela.
  if (resto && !marcouOutra(estado)) return { tipo: 'resto', ponto: resto };
  if (pedido && temTempo(estado)) return { tipo: 'pedido', ponto: pedido };
  const barraca = barracaComNovidade(estado);
  if (barraca) return { tipo: 'barraca', ponto: barraca };
  if (pedido && missao === null) return { tipo: 'pedido', ponto: pedido };
  return missao && { tipo: 'missao', ponto: missao };
}
