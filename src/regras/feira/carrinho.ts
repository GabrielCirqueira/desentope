// O carrinho da feira (F26, tópico 187): empurrado, vira com atraso de 0,15 s, desce rampa 15%
// mais rápido, não sobe escada nem mureta, puxa o lixo parado a 6 m e volta chamado com E a >20 m.

import { MOVER_DO_CARRINHO } from '#configuracao/feira/carrinho';
import { CARRINHO } from '#configuracao/jogador/pontos-de-uso';
import { LADEIRAS, type Ladeira, NIVEIS_DO_TERRENO } from '#configuracao/regioes/espaco-ocupado';
import type { Mapa } from '#configuracao/regioes/mapa';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { brinquedoProximoDaqui } from '#regras/parque/brinquedos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarDicaDaReabertura } from '#regras/reabertura/o-que-mostrar-na-mira';
import { dadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';
import { portalProximoDaqui } from '#regras/regioes/regioes';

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

interface ZonaDaFaixa extends Ladeira {
  tipo: 'ramp' | 'stairs';
  x: number;
  z: number;
  cos: number;
  sin: number;
}

const guardadosDaFaixa = new WeakMap<Mapa, ZonaDaFaixa[]>();

function faixasDe(mapa: Mapa): ZonaDaFaixa[] {
  const guardado = guardadosDaFaixa.get(mapa);
  if (guardado) return guardado;
  const lista: ZonaDaFaixa[] = [];
  for (const item of mapa.items) {
    const ladeira = LADEIRAS[item.model];
    if (!ladeira) continue;
    const tipo = item.model === 'edge-ramp' ? 'ramp' : 'stairs';
    lista.push({
      ...ladeira,
      tipo,
      x: item.position[0],
      z: item.position[2],
      cos: Math.cos(item.rotationY),
      sin: Math.sin(item.rotationY),
    });
  }
  guardadosDaFaixa.set(mapa, lista);
  return lista;
}

function faixaEm(mapa: Mapa, x: number, z: number): ZonaDaFaixa | null {
  for (const faixa of faixasDe(mapa)) {
    const dx = x - faixa.x;
    const dz = z - faixa.z;
    const deLado = faixa.cos * dx - faixa.sin * dz;
    const aoLongo = faixa.sin * dx + faixa.cos * dz;
    if (
      Math.abs(deLado) <= faixa.meiaLarguraEmMetros &&
      aoLongo >= -0.15 &&
      aoLongo <= faixa.profundidadeEmMetros + 0.15
    ) {
      return faixa;
    }
  }
  return null;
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

const distanciaPara = (estado: EstadoDoJogo): number =>
  Math.hypot(estado.carrinho.x - estado.jogador.x, estado.carrinho.z - estado.jogador.z);

/** O carrinho está nas mãos ou estacionado perto da pessoa (para vender na caçamba). */
export const jogadorPertoDoCarrinho = (estado: EstadoDoJogo): boolean =>
  carrinhoDisponivel(estado) &&
  (estado.carrinho.segurado || distanciaPara(estado) <= CARRINHO.puxadaEmMetros);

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

/** A parte da velocidade que sobra empurrando o carrinho (+15% ao descer a rampa). */
export function parteDaVelocidadeDoCarrinho(estado: EstadoDoJogo): number {
  if (!estado.carrinho.segurado) return 1;
  const base =
    CARRINHO.parteVaziaDaVelocidade +
    (CARRINHO.parteCheiaDaVelocidade - CARRINHO.parteVaziaDaVelocidade) *
      enchimentoDoCarrinho(estado);
  const faixa = faixaEm(dadosDe(estado).mapa, estado.jogador.x, estado.jogador.z);
  if (faixa?.tipo !== 'ramp') return base;
  const descida = estado.movimento.vx * faixa.sin + estado.movimento.vz * faixa.cos;
  return descida > MOVER_DO_CARRINHO.rampaParaBaixoVelocidadeMinima
    ? base * (1 + MOVER_DO_CARRINHO.rampaParaBaixoBonus)
    : base;
}

/** Empurrando o carrinho não se sobe escada nem mureta alta: só rampa. */
export function passoDosBlocosDoCarrinho(estado: EstadoDoJogo, x: number, z: number): boolean {
  if (!estado.carrinho.segurado) return false;
  const dados = dadosDe(estado);
  const proximoY = dados.terreno.alturaEm(x, z);
  if (proximoY === null) return true;
  if (proximoY - estado.jogador.y > MOVER_DO_CARRINHO.degrauMaximoEmMetros) return true;
  const faixa = faixaEm(dados.mapa, x, z);
  if (faixa?.tipo !== 'stairs') return false;
  // Escada não serve para subir com o carrinho: barra qualquer subida por ela.
  return (
    proximoY > estado.jogador.y + 1e-4 ||
    estado.jogador.y < NIVEIS_DO_TERRENO.calcadaEmMetros - 0.05
  );
}

/** O que o E faz com o carrinho agora: pegar, soltar, chamar de longe ou nada. */
export function conviteDoCarrinho(estado: EstadoDoJogo): 'grab' | 'drop' | 'recall' | null {
  if (!carrinhoDisponivel(estado)) return null;
  if (estado.carrinho.chamadaEmSegundos > 0) return 'recall';
  const ocupado = pegarInteracaoProximoDaqui(estado) !== null;
  if (estado.carrinho.segurado)
    return ocupado || portalProximoDaqui(estado) !== null ? null : 'drop';
  return !ocupado && distanciaPara(estado) <= CARRINHO.agarradaEmMetros ? 'grab' : null;
}

function livreParaChamada(estado: EstadoDoJogo): boolean {
  if (estado.alvoDaMira >= 0) return false;
  if (pegarInteracaoProximoDaqui(estado) !== null || portalProximoDaqui(estado) !== null)
    return false;
  if (brinquedoProximoDaqui(estado) !== null) return false;
  return pegarDicaDaReabertura(estado).tipo === 'none';
}

/** Pegar, soltar e chamar o carrinho com o E; e levar ele à frente com atraso de 0,15 s na curva. */
export function atualizarCarrinho(
  estado: EstadoDoJogo,
  segurarE: boolean,
  dtEmSegundos: number,
): void {
  const { carrinho, jogador } = estado;
  const apertado =
    segurarE &&
    !carrinho.toqueUsado &&
    carrinho.chamadaEmSegundos === 0 &&
    !estado.reabertura.segurado;
  if (!segurarE) carrinho.toqueUsado = false;
  if (!carrinhoDisponivel(estado)) {
    carrinho.segurado = false;
    return;
  }
  const posto = pegarInteracaoProximoDaqui(estado) !== null;
  const portao = portalProximoDaqui(estado) !== null;
  const agarrada =
    !carrinho.segurado && !posto && distanciaPara(estado) <= CARRINHO.agarradaEmMetros;
  const queda = carrinho.segurado && !posto && !portao;
  if (apertado && (agarrada || queda)) {
    carrinho.segurado = !carrinho.segurado;
    if (carrinho.segurado) carrinho.giro = jogador.giro;
    carrinho.toqueUsado = true;
  }
  chamarDeVolta(
    estado,
    segurarE && !carrinho.toqueUsado && !carrinho.segurado && livreParaChamada(estado),
    dtEmSegundos,
  );
  if (!carrinho.segurado) return;
  const diferenca = Math.atan2(
    Math.sin(jogador.giro - carrinho.giro),
    Math.cos(jogador.giro - carrinho.giro),
  );
  const acompanhamento = 1 - Math.exp(-dtEmSegundos / MOVER_DO_CARRINHO.atrasoDaViradaEmSegundos);
  carrinho.giro += diferenca * acompanhamento;
  carrinho.x = jogador.x - Math.sin(carrinho.giro) * CARRINHO.adianteEmMetros;
  carrinho.z = jogador.z - Math.cos(carrinho.giro) * CARRINHO.adianteEmMetros;
}

/** E segurado por 1 s, sem alvo e a mais de 20 m do carrinho, traz ele para perto. */
function chamarDeVolta(estado: EstadoDoJogo, segurando: boolean, dtEmSegundos: number): void {
  const { carrinho } = estado;
  if (!segurando || distanciaPara(estado) <= CARRINHO.chamadaEmMetros) {
    carrinho.chamadaEmSegundos = 0;
    return;
  }
  carrinho.chamadaEmSegundos += dtEmSegundos;
  if (carrinho.chamadaEmSegundos < CARRINHO.chamadaEmSegundos) return;
  carrinho.chamadaEmSegundos = 0;
  carrinho.toqueUsado = true;
  estacionarCarrinhoNaPessoa(estado);
}
