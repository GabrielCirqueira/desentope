// O que a barraca vende: as 8 ferramentas e as 3 melhorias da pessoa, com o número de agora e o do
// nível seguinte. A conta é toda das regras; aqui ela só vira texto.

import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import {
  BARRA_DE_FERRAMENTAS,
  LUGARES_DA_BARRA_DE_FERRAMENTAS,
} from '#configuracao/ferramentas/comum/barra';
import {
  type IdDaFerramentaDeGari,
  LIMITES_DO_NIVEL_DA_FERRAMENTA,
  NIVEIS_DA_FERRAMENTA,
} from '#configuracao/ferramentas/comum/ferramentas';
import { FERRAMENTAS_DO_CHAO, MODELOS_DO_CHAO } from '#configuracao/lodo/escovoes';
import { IMAGENS_DA_MELHORIA } from '#interface/painel/bolso/proximas-melhorias';
import { limiteDaMelhoria, pegarCustoDaMelhoria } from '#regras/comercio/melhorias';
import { type Numeros, pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import { alcanceEm, potenciaDoNivel } from '#regras/ferramentas/comum/gestos';
import {
  limiteDoNivelDaFerramenta,
  pegarCustoDaFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import { limiteDoRasteloEm } from '#regras/ferramentas/rastelo/carga-do-rastelo';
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
  /** O que muda no próximo marco, se houver. */
  marco: string | null;
  /** No limite de agora: qual rua abre mais níveis, ou nível máximo. */
  limite: string;
}

export const ITENS_DA_FERRAMENTA: readonly IdDaFerramentaDeGari[] =
  LUGARES_DA_BARRA_DE_FERRAMENTAS.map((lugar) => lugar.ferramenta);
export const ITENS_DA_PESSOA = ['strength', 'speed', 'backpack'] as const;

const ehFerramenta = (id: ItemId): id is IdDaFerramentaDeGari =>
  (ITENS_DA_FERRAMENTA as readonly ItemId[]).includes(id);

const decimal = (valor: number, lugares: number): string =>
  valor.toLocaleString('pt-BR', { maximumFractionDigits: lugares });
const metros = (valor: number): string => t('card.meters', { valor: decimal(valor, 2) });
const potencia = (ferramenta: IdDaFerramentaDeGari, nivel: number): string =>
  t('stall.percent', { valor: Math.round(potenciaDoNivel(ferramenta, nivel) * 100) });

/** O número que cada ferramenta mostra, pelo nível dela. */
const VALOR_DA_FERRAMENTA: Partial<Record<IdDaFerramentaDeGari, (nivel: number) => string>> = {
  scrubber: (nivel) => metros(FERRAMENTAS_DO_CHAO[nivel - 1]?.larguraEmMetros ?? 0),
  rake: (nivel) => t('stall.leaves', { valor: limiteDoRasteloEm(nivel) }),
  grabber: (nivel) => metros(alcanceEm('grabber', nivel)),
  shovel: (nivel) => potencia('shovel', nivel),
  hook: (nivel) => metros(alcanceEm('hook', nivel)),
  hose: (nivel) => metros(alcanceEm('hose', nivel)),
  axe: (nivel) => potencia('axe', nivel),
  sledgehammer: (nivel) => potencia('sledgehammer', nivel),
};

const VALOR_DA_PESSOA: Record<(typeof ITENS_DA_PESSOA)[number], (numeros: Numeros) => string> = {
  strength: (numeros) => decimal(numeros.strength, 1),
  speed: (numeros) => t('card.speed', { valor: decimal(numeros.caminhadaEmMetrosPorSegundo, 2) }),
  backpack: (numeros) => t('stall.pieces', { valor: decimal(numeros.capacidade, 0) }),
};

/** Sem preço: no limite de agora diz qual rua abre mais níveis; no máximo de tudo diz máx. */
function textoDoLimite(estado: EstadoDoJogo, mais: boolean): string {
  if (!mais) return t('shop.max');
  return t(estado.regioesAbertas.includes('market') ? 'shop.openPark' : 'shop.openMarket');
}

/** O próximo tipo de Escovão, e a partir de que nível. */
function proximoChao(nivel: number): string | null {
  const agora = FERRAMENTAS_DO_CHAO[nivel - 1]?.tipo;
  const lugar = FERRAMENTAS_DO_CHAO.findIndex(
    (ferramenta, indice) => indice >= nivel && ferramenta.tipo !== agora,
  );
  const tipo = FERRAMENTAS_DO_CHAO[lugar]?.tipo;
  if (lugar < 0 || !tipo) return null;
  return t('stall.nextFloor', { nivel: lugar + 1, ferramenta: t(`floorTool.${tipo}`) });
}

function marcoDaFerramenta(ferramenta: IdDaFerramentaDeGari, nivel: number): string | null {
  const marca = NIVEIS_DA_FERRAMENTA.marcos.find((candidato) => {
    const conhecido = candidato > 10 || !['axe', 'sledgehammer', 'scrubber'].includes(ferramenta);
    return candidato > nivel && conhecido;
  });
  return marca ? t(`toolMilestone.${ferramenta}.${marca}` as ChaveDoTexto) : null;
}

function itemDoEscovao(estado: EstadoDoJogo): ItemDaLoja {
  const nivel = estado.niveis.size + 1;
  const nivelMaximo = limiteDaMelhoria(estado, 'size') + 1;
  const tipo = FERRAMENTAS_DO_CHAO[nivel - 1]?.tipo ?? 'brush';
  const valor = VALOR_DA_FERRAMENTA.scrubber;
  return {
    id: 'scrubber',
    nome: t('tool.scrubber'),
    imagem: `${BARRA_DE_FERRAMENTAS.pastaDoIcone}/${MODELOS_DO_CHAO[tipo].model}.webp`,
    possuido: true,
    nivel,
    nivelMaximo,
    custo: nivel >= nivelMaximo ? null : pegarCustoDaMelhoria('size', nivel - 1),
    agora: valor?.(nivel) ?? '',
    proximo: nivel >= nivelMaximo ? null : (valor?.(nivel + 1) ?? null),
    marco: proximoChao(nivel) ?? marcoDaFerramenta('scrubber', nivel),
    limite: textoDoLimite(estado, nivel < LIMITES_DO_NIVEL_DA_FERRAMENTA.park),
  };
}

function itemDaFerramenta(estado: EstadoDoJogo, ferramenta: IdDaFerramentaDeGari): ItemDaLoja {
  const nivel = estado.ferramentas.niveis[ferramenta] ?? 0;
  const custo = pegarCustoDaFerramenta(estado, ferramenta);
  const valor = VALOR_DA_FERRAMENTA[ferramenta];
  const icone =
    LUGARES_DA_BARRA_DE_FERRAMENTAS.find((lugar) => lugar.ferramenta === ferramenta)?.icone ?? '';
  return {
    id: ferramenta,
    nome: t(`tool.${ferramenta}` as ChaveDoTexto),
    imagem: `${BARRA_DE_FERRAMENTAS.pastaDoIcone}/${icone}.webp`,
    possuido: nivel > 0,
    nivel,
    nivelMaximo: limiteDoNivelDaFerramenta(estado),
    custo,
    agora: valor?.(Math.max(1, nivel)) ?? '',
    proximo: nivel > 0 && custo !== null ? (valor?.(nivel + 1) ?? null) : null,
    marco: marcoDaFerramenta(ferramenta, nivel),
    limite: textoDoLimite(estado, nivel < LIMITES_DO_NIVEL_DA_FERRAMENTA.park),
  };
}

function itemDaPessoa(estado: EstadoDoJogo, id: (typeof ITENS_DA_PESSOA)[number]): ItemDaLoja {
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
    custo: noMaximo ? null : pegarCustoDaMelhoria(id, nivel),
    agora: valor(pegarNumeros(estado.niveis, vantagens)),
    proximo: noMaximo
      ? null
      : valor(pegarNumeros({ ...estado.niveis, [id]: nivel + 1 }, vantagens)),
    marco: null,
    limite: textoDoLimite(estado, !estado.regioesAbertas.includes('park')),
  };
}

export function pegarItemDaLoja(estado: EstadoDoJogo, id: ItemId): ItemDaLoja {
  if (id === 'scrubber') return itemDoEscovao(estado);
  return ehFerramenta(id)
    ? itemDaFerramenta(estado, id)
    : itemDaPessoa(estado, id as (typeof ITENS_DA_PESSOA)[number]);
}
