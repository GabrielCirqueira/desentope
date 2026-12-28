// O que a barraca vende: as 8 ferramentas e as 3 melhorias da pessoa, com o número de agora e o do
// nível seguinte. A conta é toda das regras; aqui ela só vira texto.

import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import {
  BARRA_DE_FERRAMENTAS,
  LUGARES_DA_BARRA_DE_FERRAMENTAS,
} from '#configuracao/ferramentas/comum/barra';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { FERRAMENTAS_DO_CHAO, MODELOS_DO_CHAO } from '#configuracao/lodo/escovoes';
import { IMAGENS_DA_MELHORIA } from '#interface/painel/bolso/proximas-melhorias';
import {
  type Fechado,
  fechadoDaFerramenta,
  ondeSaemMais,
  paraQueServe,
} from '#interface/telas/barraca/estado-do-artigo';
import { marcoDaFerramenta, proximoChao } from '#interface/telas/barraca/marcos-do-artigo';
import { decimal, valorDaFerramenta } from '#interface/telas/barraca/rendimento-do-artigo';
import { limiteDaMelhoria, pegarCustoDaMelhoria } from '#regras/comercio/melhorias';
import { type Numeros, pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import { pegarCustoDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import {
  limiteDoNivelDaFerramenta,
  proximaRegiao,
  proximoTeto,
} from '#regras/ferramentas/comum/teto-do-nivel';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { fatoresDaVantagem } from '#regras/reabertura/vantagens-das-lojas';
import { type ChaveDoTexto, t } from '#textos/textos';

/** O Escovão sobe pela melhoria de Tamanho; as outras ferramentas têm nível próprio. */
export type ItemId = IdDaFerramentaDeGari | Exclude<IdDaMelhoria, 'size'>;

export interface ItemDaLoja {
  id: ItemId;
  nome: string;
  imagem: string;
  possuido: boolean;
  nivel: number;
  nivelMaximo: number;
  /** Nulo no nível máximo de agora. */
  custo: number | null;
  agora: string;
  /** Nulo se não há nível seguinte ou se a pessoa ainda não tem a ferramenta. */
  proximo: string | null;
  /** O que muda no próximo marco; no limite de agora, onde saem mais níveis. */
  marco: string | null;
  /** No limite de agora, mas ainda sobe mais adiante. */
  temMais: boolean;
  fechado: Fechado | null;
  /** O que ela tira, neste mapa. */
  serve: string;
}

export const ITENS_DA_FERRAMENTA: readonly IdDaFerramentaDeGari[] =
  LUGARES_DA_BARRA_DE_FERRAMENTAS.map((lugar) => lugar.ferramenta);
export const ITENS_DA_PESSOA = ['strength', 'speed', 'backpack'] as const;

const ehFerramenta = (id: ItemId): id is IdDaFerramentaDeGari =>
  (ITENS_DA_FERRAMENTA as readonly ItemId[]).includes(id);

const VALOR_DA_PESSOA: Record<(typeof ITENS_DA_PESSOA)[number], (numeros: Numeros) => string> = {
  strength: (numeros) => decimal(numeros.strength, 1),
  speed: (numeros) => t('card.speed', { valor: decimal(numeros.caminhadaEmMetrosPorSegundo, 2) }),
  backpack: (numeros) => t('stall.pieces', { valor: decimal(numeros.capacidade, 0) }),
};

function itemDoEscovao(estado: EstadoDoJogo): Omit<ItemDaLoja, 'serve'> {
  const nivel = estado.niveis.size + 1;
  const nivelMaximo = limiteDaMelhoria(estado, 'size') + 1;
  const tipo = FERRAMENTAS_DO_CHAO[nivel - 1]?.tipo ?? 'brush';
  const adiante = nivel >= nivelMaximo ? proximoTeto(estado, 'scrubber') : null;
  return {
    id: 'scrubber',
    nome: t('tool.scrubber'),
    imagem: `${BARRA_DE_FERRAMENTAS.pastaDoIcone}/${MODELOS_DO_CHAO[tipo].model}.webp`,
    possuido: true,
    nivel,
    nivelMaximo,
    custo:
      nivel >= nivelMaximo ? null : pegarCustoDaMelhoria('size', nivel - 1, estado.versaoDoMapa),
    agora: valorDaFerramenta(estado, 'scrubber', nivel),
    proximo: nivel >= nivelMaximo ? null : valorDaFerramenta(estado, 'scrubber', nivel + 1),
    marco:
      nivel >= nivelMaximo
        ? ondeSaemMais(adiante)
        : (proximoChao(nivel, nivelMaximo) ?? marcoDaFerramenta('scrubber', nivel, nivelMaximo)),
    temMais: adiante !== null,
    fechado: null,
  };
}

function itemDaFerramenta(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
): Omit<ItemDaLoja, 'serve'> {
  const nivel = estado.ferramentas.niveis[ferramenta] ?? 0;
  const custo = pegarCustoDaFerramenta(estado, ferramenta);
  const nivelMaximo = limiteDoNivelDaFerramenta(estado, ferramenta);
  const sobe = nivel > 0 && custo !== null;
  const adiante = custo === null ? proximoTeto(estado, ferramenta) : null;
  const icone =
    LUGARES_DA_BARRA_DE_FERRAMENTAS.find((lugar) => lugar.ferramenta === ferramenta)?.icone ?? '';
  return {
    id: ferramenta,
    nome: t(`tool.${ferramenta}` as ChaveDoTexto),
    imagem: `${BARRA_DE_FERRAMENTAS.pastaDoIcone}/${icone}.webp`,
    possuido: nivel > 0,
    nivel,
    nivelMaximo,
    custo,
    agora: valorDaFerramenta(estado, ferramenta, Math.max(1, nivel)),
    proximo: sobe ? valorDaFerramenta(estado, ferramenta, nivel + 1) : null,
    marco:
      custo === null ? ondeSaemMais(adiante) : marcoDaFerramenta(ferramenta, nivel, nivelMaximo),
    temMais: adiante !== null,
    fechado: fechadoDaFerramenta(estado, ferramenta, ITENS_DA_FERRAMENTA),
  };
}

function itemDaPessoa(
  estado: EstadoDoJogo,
  id: (typeof ITENS_DA_PESSOA)[number],
): Omit<ItemDaLoja, 'serve'> {
  const nivel = estado.niveis[id];
  const nivelMaximo = limiteDaMelhoria(estado, id);
  const vantagens = fatoresDaVantagem(estado);
  const valor = VALOR_DA_PESSOA[id];
  const noMaximo = nivel >= nivelMaximo;
  return {
    id,
    nome: t(`upgrade.${id}.name`),
    imagem: IMAGENS_DA_MELHORIA[id],
    possuido: true,
    nivel,
    nivelMaximo,
    custo: noMaximo ? null : pegarCustoDaMelhoria(id, nivel, estado.versaoDoMapa),
    agora: valor(pegarNumeros(estado.niveis, vantagens)),
    proximo: noMaximo
      ? null
      : valor(pegarNumeros({ ...estado.niveis, [id]: nivel + 1 }, vantagens)),
    marco: noMaximo ? ondeSaemMais(proximaRegiao(estado)) : null,
    temMais: noMaximo && proximaRegiao(estado) !== null,
    fechado: null,
  };
}

export function pegarItemDaLoja(estado: EstadoDoJogo, id: ItemId): ItemDaLoja {
  return { ...itemSemUso(estado, id), serve: paraQueServe(estado, id) };
}

function itemSemUso(estado: EstadoDoJogo, id: ItemId): Omit<ItemDaLoja, 'serve'> {
  if (id === 'scrubber') return itemDoEscovao(estado);
  return ehFerramenta(id)
    ? itemDaFerramenta(estado, id)
    : itemDaPessoa(estado, id as (typeof ITENS_DA_PESSOA)[number]);
}
