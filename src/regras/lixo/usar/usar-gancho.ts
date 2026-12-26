// O botão de usar com o gancho na mão.

import { arrancado, atualizarGancho } from '#regras/ferramentas/gancho/gancho';
import { finalOcupado } from '#regras/final/final-ocupado';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { usarUmaVez } from '#regras/lixo/usar/uma-puxada';
import { totalDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O gancho só puxa depois de prender; as outras ferramentas puxam direto. */
export function estaLigado(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): boolean {
  const preso = atualizarGancho(estado, segurado && !finalOcupado(estado), dt, eventos);
  return preso || estado.ferramentas.segurado !== 'hook';
}

/** Gancho 20: o segundo objeto preso leva a mesma puxada, e sai junto com o primeiro. */
export function puxarParceiro(estado: EstadoDoJogo, primeiro: Alvo, eventos: EventoDoJogo[]): void {
  const parceiro = estado.alvos[estado.hook.parceiro];
  if (!parceiro || parceiro.pecasRestantes === 0) return;
  const menos = primeiro.pecasRestantes === 0 ? totalDoGrande(dadosDe(estado), parceiro) : 0;
  usarUmaVez(estado, parceiro, eventos, { menos, semRaro: true });
}

/** O tranco do gancho no objeto grande: solta de uma vez. Verdadeiro se soltou. */
export function arrancar(estado: EstadoDoJogo, dt: number, eventos: EventoDoJogo[]): boolean {
  const alvo = estado.alvos[estado.hook.alvo];
  if (!alvo || !arrancado(estado, dt)) return false;
  usarUmaVez(estado, alvo, eventos, { menos: totalDoGrande(dadosDe(estado), alvo) });
  puxarParceiro(estado, alvo, eventos);
  return true;
}
