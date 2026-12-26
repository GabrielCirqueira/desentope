// Cada tipo de alvo tem a sua regra de uso.

import { aplicarRalo } from '#regras/agua/ralos';
import { aplicarLavagem } from '#regras/ferramentas/mangueira/lavar';
import type { Alvo, Potencia } from '#regras/lixo/alvos/alvo';
import { aplicarDano } from '#regras/lixo/alvos/tirar-pecas';
import { catar } from '#regras/lixo/mochila/recolher-punhado';
import { aplicarDanoDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

export function usarAlvo(
  estado: EstadoDoJogo,
  alvo: Alvo,
  potencia: Potencia,
  eventos: EventoDoJogo[],
): void {
  const { indice } = alvo;
  if (alvo.tipo === 'loose') catar(estado, indice, potencia, eventos);
  else if (alvo.tipo === 'big') aplicarDanoDoGrande(estado, indice, potencia, eventos);
  else if (alvo.tipo === 'dirt') aplicarLavagem(estado, indice, potencia, eventos);
  else if (alvo.tipo === 'drain') aplicarRalo(estado, indice, potencia, eventos);
  else aplicarDano(estado, indice, potencia, eventos);
}
