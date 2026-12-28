// A partida que uma prova pede, montada pronta.

import {
  IDS_DA_MELHORIA,
  MELHORIAS,
  type NiveisDaMelhoria,
} from '#configuracao/comercio/melhorias';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { IDS_DA_REGIAO, type IdDaRegiao } from '#configuracao/regioes/regioes';
import { pularPara } from '#regras/desenvolvimento/pular-para';
import { assentarAreas } from '#regras/lixo/areas/area-pronta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { pegarRarosVisiveis } from '#regras/raros/raros';
import { recolherMoedasDaTodaRegiaoVisivel } from '#regras/regioes/moedas-antigas';
import { entrarRegiao } from '#regras/regioes/regioes';

/** A partida que o roteiro pede. O que não for dito fica como numa partida nova. */
export interface Receita {
  semente?: number;
  /** Para provas do mapa antigo, que tem todo material na praça. */
  versaoDoMapa?: number;
  regiao?: IdDaRegiao;
  /** Quanto da região (e, na praça, quantas áreas) já está limpo. */
  limpo?: number;
  areas?: number;
  dinheiro?: number;
  niveis?: Partial<NiveisDaMelhoria>;
  ferramentas?: Partial<Record<IdDaFerramentaDeGari, number>>;
  mao?: IdDaFerramentaDeGari;
  consertos?: number[];
  lojas?: number[];
  minutos?: number;
  /** Mexe direto no estado antes de gravar. */
  ajuste?: (estado: EstadoDoJogo) => void;
}

/** As regiões antes da pedida ficam limpas e abertas, como em quem chegou lá jogando. */
export function montarEstado(receita: Receita): EstadoDoJogo {
  const estado = criarEstadoInicial(receita.semente ?? 1, receita.versaoDoMapa);
  const regiao = receita.regiao ?? 'plaza';
  const niveis = Object.fromEntries(
    IDS_DA_MELHORIA.map((id) => [
      id,
      Math.min(MELHORIAS[id].nivelMaximo, receita.niveis?.[id] ?? 0),
    ]),
  );
  const pulo = { limpoEmPorcentagem: receita.limpo, areas: receita.areas, niveis };
  for (const id of IDS_DA_REGIAO) {
    if (id !== 'plaza') {
      estado.regioesAbertas.push(id);
      entrarRegiao(estado, id);
    }
    pularPara(estado, id === regiao ? pulo : { limpoEmPorcentagem: 100, niveis });
    // Quem limpou também catou os raros; sem isso a área não fica pronta.
    estado.rarosAchados.push(...pegarRarosVisiveis(estado));
    recolherMoedasDaTodaRegiaoVisivel(estado);
    assentarAreas(estado, []);
    if (id === regiao) break;
  }
  estado.dinheiro = receita.dinheiro ?? 0;
  estado.segundosJogados = (receita.minutos ?? 0) * 60;
  for (const marca of Object.keys(estado.done) as (keyof EstadoDoJogo['done'])[])
    estado.done[marca] = true;
  aplicarExtras(estado, receita);
  // Depois do final da praça, a partida segue nas outras regiões.
  if (regiao !== 'plaza') estado.finale = { etapa: 'done', segundos: 0 };
  receita.ajuste?.(estado);
  return estado;
}

/** Ferramentas, consertos e lojas da região pedida. */
function aplicarExtras(estado: EstadoDoJogo, receita: Receita): void {
  Object.assign(estado.ferramentas.niveis, receita.ferramentas ?? {});
  if (receita.mao) estado.ferramentas.segurado = receita.mao;
  for (const indice of receita.consertos ?? []) estado.reabertura.consertado[indice] = true;
  for (const indice of receita.lojas ?? []) {
    estado.reabertura.shopOpen[indice] = true;
    estado.reabertura.lojaPaga[indice] = true;
    estado.reabertura.tabuasDaLoja[indice] = 3;
  }
}
