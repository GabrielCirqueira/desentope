// O que a pessoa fez na praça, para a tela do fim dela.
import { IDS_DA_MELHORIA } from '#configuracao/comercio/melhorias';
import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { REGIOES } from '#configuracao/regioes/regioes';
import { pegarCustoDaMelhoria } from '#regras/comercio/melhorias';
import { precoDoNivel } from '#regras/ferramentas/comum/posse-e-troca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export interface ResumoDaPraca {
  segundos: number;
  pecas: number;
  raros: number;
  /** O que está no bolso mais o que já foi gasto. */
  ganhoEmDinheiro: number;
  /** A posição da área mais rápida, ou -1. */
  melhorArea: number;
  melhorAreaEmSegundos: number;
}

function gastoNaBarraca(estado: EstadoDoJogo): number {
  const { niveis, ferramentas } = estado;
  let total = 0;
  for (const id of IDS_DA_MELHORIA)
    for (let nivel = 0; nivel < niveis[id]; nivel++)
      total += pegarCustoDaMelhoria(id, nivel, estado.versaoDoMapa);
  for (const id of IDS_DAS_FERRAMENTAS_DE_GARI)
    for (let nivel = 0; nivel < (ferramentas.niveis[id] ?? 0); nivel++)
      total += precoDoNivel(estado, id, nivel) ?? 0;
  return total;
}

function gastoNaPraca({ reabertura, regioesAbertas }: EstadoDoJogo): number {
  const { consertos, lojas } = dadosDaRegiao('plaza');
  let total = 0;
  for (const [indice, conserto] of consertos.entries())
    if (reabertura.consertado[indice]) total += conserto?.precoEmDinheiro ?? 0;
  for (const [indice, loja] of lojas.entries())
    if (reabertura.shopOpen[indice]) total += loja?.precoEmDinheiro ?? 0;
  for (const { id, aberto } of REGIOES)
    if (aberto && regioesAbertas.includes(id)) total += aberto.precoEmDinheiro;
  return total;
}

/** A área em que a pessoa ficou menos tempo, entre as que ela limpou. */
function acharMelhorArea({ numeros }: EstadoDoJogo): number {
  let melhor = -1;
  for (const [area, segundos] of numeros.areaEmSegundos.entries())
    if (segundos > 0 && (melhor < 0 || segundos < (numeros.areaEmSegundos[melhor] ?? 0)))
      melhor = area;
  return melhor;
}

export function pegarResumoDaPraca(estado: EstadoDoJogo): ResumoDaPraca {
  const melhorArea = acharMelhorArea(estado);
  return {
    segundos: estado.segundosJogados,
    pecas: estado.alvos.reduce((soma, alvo) => soma + alvo.pecas - alvo.pecasRestantes, 0),
    raros: estado.rarosAchados.length,
    ganhoEmDinheiro: Math.floor(estado.dinheiro) + gastoNaBarraca(estado) + gastoNaPraca(estado),
    melhorArea,
    melhorAreaEmSegundos: estado.numeros.areaEmSegundos[melhorArea] ?? 0,
  };
}

/** O que ainda dá para fazer numa praça já limpa. `null` se ela não terminou. */
export function pegarSobraDaPraca(
  estado: EstadoDoJogo,
): { lojas: number; pedidos: number; consertos: number } | null {
  if (estado.regiao !== 'plaza' || estado.finale.etapa !== 'done') return null;
  const { consertos, lojas } = dadosDaRegiao('plaza');
  const { reabertura } = estado;
  let fechadas = 0;
  let quebrados = 0;
  // As listas podem ter buracos: conta só o que existe no mapa.
  for (const [indice, loja] of lojas.entries())
    if (loja && !reabertura.shopOpen[indice]) fechadas++;
  for (const [indice, item] of consertos.entries())
    if (item && !reabertura.consertado[indice]) quebrados++;
  return {
    lojas: fechadas,
    pedidos: reabertura.pedido.etapa === 'none' ? 0 : 1,
    consertos: quebrados,
  };
}
