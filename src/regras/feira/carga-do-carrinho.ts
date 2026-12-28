// O carrinho e o lixo dentro dele: quanto leva, quanto cabe e quando puxa sozinho.

import { CARRINHO } from '#configuracao/jogador/pontos-de-uso';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export interface EstadoDoCarrinho {
  x: number;
  z: number;
  giro: number;
  /** Nas alças: anda com a pessoa e as mãos ficam ocupadas. */
  segurado: boolean;
  /** O lixo dentro, por área, como na mochila. */
  carga: number[];
  /** Segundos de E segurado sem alvo, longe do carrinho. */
  chamadaEmSegundos: number;
  /** O E que pegou ou soltou o carrinho não conta como segurar. */
  toqueUsado: boolean;
}

export function criarCarrinho(areas: number): EstadoDoCarrinho {
  return {
    x: 0,
    z: 0,
    giro: 0,
    segurado: false,
    carga: Array.from({ length: areas }, () => 0),
    chamadaEmSegundos: 0,
    toqueUsado: false,
  };
}

export const quantidadeDeCarrinhos = (estado: EstadoDoJogo): number =>
  estado.carrinho.carga.reduce((soma, quantidade) => soma + quantidade, 0);

export const capacidadeDoCarrinho = (estado: EstadoDoJogo): number =>
  CARRINHO.mochilas * pegarNumerosDe(estado).capacidade;

/** Na feira desde o começo; nas outras regiões, depois que a feira estiver limpa. */
export function carrinhoDisponivel(estado: EstadoDoJogo): boolean {
  if (estado.regiao === 'market') return true;
  return (estado.progressoDaRegiao.market ?? 0) >= dadosDaRegiao('market').areas.length;
}

export const distanciaPara = (estado: EstadoDoJogo): number =>
  Math.hypot(estado.carrinho.x - estado.jogador.x, estado.carrinho.z - estado.jogador.z);

/** O carrinho está nas mãos ou estacionado perto da pessoa (para vender na caçamba). */
export const jogadorPertoDoCarrinho = (estado: EstadoDoJogo): boolean =>
  carrinhoDisponivel(estado) &&
  (estado.carrinho.segurado || distanciaPara(estado) <= CARRINHO.despejoEmMetros);

/** Põe o carrinho ao lado da pessoa, solto (ao chegar numa região ou ao ser chamado). */
export function estacionarCarrinhoNaPessoa(estado: EstadoDoJogo): void {
  const { jogador, carrinho } = estado;
  carrinho.segurado = false;
  carrinho.giro = jogador.giro;
  carrinho.x = jogador.x - Math.sin(jogador.giro) * CARRINHO.adianteEmMetros;
  carrinho.z = jogador.z - Math.cos(jogador.giro) * CARRINHO.adianteEmMetros;
}

/** Quanto o carrinho cabe a mais, quando ele puxa o lixo (parado e perto). */
export function espacoDoCarrinho(estado: EstadoDoJogo): number {
  if (
    !carrinhoDisponivel(estado) ||
    estado.carrinho.segurado ||
    distanciaPara(estado) > CARRINHO.puxadaEmMetros
  )
    return 0;
  return Math.max(0, capacidadeDoCarrinho(estado) - quantidadeDeCarrinhos(estado));
}

export const carrinhoTemEspaco = (estado: EstadoDoJogo): boolean =>
  carrinhoDisponivel(estado) && quantidadeDeCarrinhos(estado) < capacidadeDoCarrinho(estado);

const semLugarNaMochila = (estado: EstadoDoJogo): boolean =>
  pegarEspacoLivre(estado, pegarNumerosDe(estado).capacidade) === 0;

/** Mochila cheia com o carrinho por perto: o que couber passa para ele, sem parar o trabalho. */
export function despejarParaOCarrinho(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  // No meio de uma venda, quem leva é a caçamba.
  if (estado.venda.segundos > 0 || !semLugarNaMochila(estado)) return;
  if (!jogadorPertoDoCarrinho(estado) || !carrinhoTemEspaco(estado)) return;
  let vaga = capacidadeDoCarrinho(estado) - quantidadeDeCarrinhos(estado);
  const porArea = estado.backpack.map((quantidade, area) => {
    const vai = Math.min(vaga, quantidade);
    vaga -= vai;
    estado.backpack[area] = quantidade - vai;
    estado.carrinho.carga[area] = (estado.carrinho.carga[area] ?? 0) + vai;
    return vai;
  });
  eventos.push({ type: 'mochilaNoCarrinho', porArea });
}

/** Guarda as peças recolhidas: primeiro o carrinho, se ele puxa, e o que sobrar vai à mochila. */
export function guardarColetado(
  estado: EstadoDoJogo,
  area: number,
  quantidade: number,
  paraMochila: (area: number, quantidade: number) => void,
): void {
  const noCarrinho = Math.min(quantidade, espacoDoCarrinho(estado));
  if (noCarrinho > 0) estado.carrinho.carga[area] = (estado.carrinho.carga[area] ?? 0) + noCarrinho;
  if (quantidade > noCarrinho) paraMochila(area, quantidade - noCarrinho);
}

/** De 0 (vazio) a 1 (cheio). */
export function enchimentoDoCarrinho(estado: EstadoDoJogo): number {
  return quantidadeDeCarrinhos(estado) / Math.max(1, capacidadeDoCarrinho(estado));
}
