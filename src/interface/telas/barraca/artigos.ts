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
import { decimal, valorDaFerramenta } from '#interface/telas/barraca/rendimento-do-artigo';
import { limiteDaMelhoria, pegarCustoDaMelhoria } from '#regras/comercio/melhorias';
import { type Numeros, pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import { pegarCustoDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { limiteDoNivelDaFerramenta } from '#regras/ferramentas/comum/teto-do-nivel';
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
  /** O que muda no próximo marco; no limite de agora, qual rua abre mais níveis. */
  marco: string | null;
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

/** No limite de agora: qual rua abre mais níveis, ou nada, no máximo de tudo. */
function quemAbreMais(estado: EstadoDoJogo, mais: boolean): string | null {
  if (!mais) return null;
  return t(estado.regioesAbertas.includes('market') ? 'shop.openPark' : 'shop.openMarket');
}

/** O próximo tipo de Escovão, e a partir de que nível. */
function proximoChao(nivel: number, nivelMaximo: number): string | null {
  const agora = FERRAMENTAS_DO_CHAO[nivel - 1]?.tipo;
  const lugar = FERRAMENTAS_DO_CHAO.findIndex(
    (ferramenta, indice) => indice >= nivel && ferramenta.tipo !== agora,
  );
  const tipo = FERRAMENTAS_DO_CHAO[lugar]?.tipo;
  if (lugar < 0 || lugar >= nivelMaximo || !tipo) return null;
  const que = t('stall.nextFloor', { ferramenta: t(`floorTool.${tipo}`) });
  return faltamPara(lugar + 1 - nivel, que);
}

/** O marco com quantos níveis faltam. */
const faltamPara = (niveis: number, que: string): string =>
  niveis === 1 ? t('stall.nextLevel', { que }) : t('stall.nextMark', { niveis, que });

/** O próximo marco que dá para comprar agora: nunca um além do limite. */
function marcoDaFerramenta(
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
  nivelMaximo: number,
): string | null {
  const { marcos, marcosDaMarreta, marcosDoMachado, marcosDaMangueira } = NIVEIS_DA_FERRAMENTA;
  const proprios: Partial<Record<IdDaFerramentaDeGari, readonly number[]>> = {
    sledgehammer: marcosDaMarreta,
    axe: marcosDoMachado,
    hose: marcosDaMangueira,
  };
  const marca = (proprios[ferramenta] ?? marcos).find((candidato) => {
    const conhecido = candidato > 10 || ferramenta !== 'scrubber';
    return candidato > nivel && candidato <= nivelMaximo && conhecido;
  });
  return marca
    ? faltamPara(marca - nivel, t(`toolMilestone.${ferramenta}.${marca}` as ChaveDoTexto))
    : null;
}

function itemDoEscovao(estado: EstadoDoJogo): ItemDaLoja {
  const nivel = estado.niveis.size + 1;
  const nivelMaximo = limiteDaMelhoria(estado, 'size') + 1;
  const tipo = FERRAMENTAS_DO_CHAO[nivel - 1]?.tipo ?? 'brush';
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
        ? quemAbreMais(estado, nivel < LIMITES_DO_NIVEL_DA_FERRAMENTA.park)
        : (proximoChao(nivel, nivelMaximo) ?? marcoDaFerramenta('scrubber', nivel, nivelMaximo)),
  };
}

function itemDaFerramenta(estado: EstadoDoJogo, ferramenta: IdDaFerramentaDeGari): ItemDaLoja {
  const nivel = estado.ferramentas.niveis[ferramenta] ?? 0;
  const custo = pegarCustoDaFerramenta(estado, ferramenta);
  const nivelMaximo = limiteDoNivelDaFerramenta(estado, ferramenta);
  const sobe = nivel > 0 && custo !== null;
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
      custo === null
        ? quemAbreMais(estado, nivel < LIMITES_DO_NIVEL_DA_FERRAMENTA.park)
        : marcoDaFerramenta(ferramenta, nivel, nivelMaximo),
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
    custo: noMaximo ? null : pegarCustoDaMelhoria(id, nivel, estado.versaoDoMapa),
    agora: valor(pegarNumeros(estado.niveis, vantagens)),
    proximo: noMaximo
      ? null
      : valor(pegarNumeros({ ...estado.niveis, [id]: nivel + 1 }, vantagens)),
    marco: noMaximo ? quemAbreMais(estado, !estado.regioesAbertas.includes('park')) : null,
  };
}

export function pegarItemDaLoja(estado: EstadoDoJogo, id: ItemId): ItemDaLoja {
  if (id === 'scrubber') return itemDoEscovao(estado);
  return ehFerramenta(id)
    ? itemDaFerramenta(estado, id)
    : itemDaPessoa(estado, id as (typeof ITENS_DA_PESSOA)[number]);
}
