// O que cada ferramenta rende, em palavras. A conta é das regras; aqui ela só vira texto.

import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';
import {
  forcaDoPuxao,
  monteDeExemplo,
  pecasPorSegundo,
  segundosPorMancha,
} from '#regras/comercio/rendimento-das-ferramentas';
import { limiteDoRasteloEm } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

export const decimal = (valor: number, lugares: number): string =>
  valor.toLocaleString('pt-BR', { maximumFractionDigits: lugares });

const metros = (valor: number): string => t('card.meters', { valor: decimal(valor, 2) });

/** De 100 para cima, sem casas. */
const ritmo = (valor: number): string => decimal(valor, valor < 100 ? 1 : 0);

function ritmoDoMonte(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
): string {
  const monte = monteDeExemplo(estado, ferramenta);
  return monte ? ritmo(pecasPorSegundo(estado, ferramenta, nivel, monte)) : '—';
}

function segundosDaMancha(estado: EstadoDoJogo, nivel: number): string {
  const segundos = segundosPorMancha(estado, nivel);
  return segundos === null ? '—' : t('stall.seconds', { valor: decimal(segundos, 2) });
}

/** O número principal de cada ferramenta neste nível: o que mais se sente. */
export function valorDaFerramenta(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
): string {
  switch (ferramenta) {
    case 'scrubber':
      return metros(FERRAMENTAS_DO_CHAO[nivel - 1]?.larguraEmMetros ?? 0);
    case 'rake':
      return t('stall.leaves', { valor: limiteDoRasteloEm(nivel) });
    case 'hook':
      return t('stall.percent', { valor: Math.round(forcaDoPuxao(nivel) * 100) });
    case 'hose':
      return segundosDaMancha(estado, nivel);
    default:
      return ritmoDoMonte(estado, ferramenta, nivel);
  }
}
