// Quando uma pessoa boa de mão soltaria o botão: a pá na faixa clara, a marreta no alto.

import { TRANCO } from '#configuracao/ferramentas/gancho/tranco';
import { faixaDaPa, nivelDe } from '#regras/ferramentas/comum/marcos-de-nivel';
import type { EstadoDoJogo } from '#regras/partida/estado';

export function ehHoraDeSoltar(estado: EstadoDoJogo): boolean {
  const { gesto, ferramentas } = estado;
  if (ferramentas.segurado === 'shovel')
    return gesto.cargaDaPa >= faixaDaPa(nivelDe(estado, 'shovel')).from + 0.03;
  if (ferramentas.segurado === 'hook') return estado.hook.carga >= TRANCO.bomDe + 0.03;
  if (ferramentas.segurado === 'sledgehammer')
    return gesto.swing.elevacao >= 1 || gesto.swing.quedaEmSegundos >= 0;
  return false;
}
