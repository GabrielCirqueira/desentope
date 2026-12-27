// Que monte ou objeto grande ocupa um ponto do chão, para o cachorro não entrar nele.
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { CACHORRO } from '#configuracao/moradores/bichos';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';

export const ocupaChao = (alvo: Alvo): boolean =>
  alvo.pecasRestantes > 0 && (alvo.tipo === 'pile' || alvo.tipo === 'big');

/** O ponto cai dentro do alvo, com a folga do cachorro. */
export const ocupaPonto = (alvo: Alvo, x: number, z: number): boolean =>
  Math.hypot(alvo.x - x, alvo.z - z) <
  RAIO_DO_ALVO_EM_METROS[alvo.tipo] + CACHORRO.desvio.folgaEmMetros;

export function acharMonte(estado: EstadoDoJogo, x: number, z: number): Alvo | null {
  for (const alvo of estado.alvos) if (ocupaChao(alvo) && ocupaPonto(alvo, x, z)) return alvo;
  return null;
}
