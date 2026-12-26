// As rampas e escadas do mapa, do jeito que o carrinho as vê.

import { MOVER_DO_CARRINHO } from '#configuracao/feira/carrinho';
import { CARRINHO } from '#configuracao/jogador/pontos-de-uso';
import { LADEIRAS, type Ladeira, NIVEIS_DO_TERRENO } from '#configuracao/regioes/espaco-ocupado';
import type { Mapa } from '#configuracao/regioes/mapa';
import { enchimentoDoCarrinho } from '#regras/feira/carga-do-carrinho';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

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
