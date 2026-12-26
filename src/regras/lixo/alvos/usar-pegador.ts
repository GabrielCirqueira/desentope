// O botão de usar com o pegador ou com as mãos vazias.

import { GESTOS, MAOS } from '#configuracao/ferramentas/comum/ferramentas';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { passoDoCombo } from '#regras/ferramentas/comum/gestos';
import { vazioAutomatico } from '#regras/ferramentas/comum/niveis-altos';
import { agarrarSolto, usarMaos } from '#regras/ferramentas/pegador/catar';
import { finalOcupado } from '#regras/final/final-ocupado';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { ponte, seguirFoco } from '#regras/lixo/alvos/avisar-por-area';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** Quantas puxadas por segundo: o pegador é mais rápido que a Velocidade. */
export const puxarTaxa = (estado: EstadoDoJogo): number =>
  estado.ferramentas.segurado === 'grabber'
    ? Math.max(GESTOS.grabber.puxadasPorSegundo, pegarNumerosDe(estado).puxadasPorSegundo)
    : pegarNumerosDe(estado).puxadasPorSegundo;

/** Pegador 20: o monte de garrafas sob a mira esvazia sem segurar. */
export function esvaziarGarrafas(estado: EstadoDoJogo, dt: number, eventos: EventoDoJogo[]): void {
  if (finalOcupado(estado)) return;
  const from = eventos.length;
  const monte = vazioAutomatico(estado, dt, eventos);
  if (!monte) return;
  ponte(estado, from, eventos, true);
  seguirFoco(estado, monte.area, monte.dano);
}

/** Mãos vazias e pegador catam o solto do chão. Verdadeiro se isso gastou a puxada. */
export function escolherSolto(
  estado: EstadoDoJogo,
  alvo: Alvo | undefined,
  dt: number,
  eventos: EventoDoJogo[],
): boolean {
  const { segurado } = estado.ferramentas;
  // Mãos vazias sem alvo de puxar: catam o solto mais perto, 4 por segundo.
  if (!alvo && segurado === 'hands') {
    if (usarMaos(estado, dt, eventos)) estado.esperaDaPuxadaEmSegundos = 1 / MAOS.puxadasPorSegundo;
    return true;
  }
  // O pegador recolhe o solto sob a mira e, do nível 15 em diante, o que ficou para trás.
  if (segurado !== 'grabber' || !agarrarSolto(estado, !alvo, eventos)) return false;
  passoDoCombo(estado, true, 0, eventos);
  estado.esperaDaPuxadaEmSegundos = 1 / puxarTaxa(estado);
  return !alvo;
}
