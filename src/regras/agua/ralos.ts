// O ralo de cada área: quando abre e o que limpa.
import { RALO } from '#configuracao/lixo/tipos-de-alvo';
import type { Alvo, Potencia } from '#regras/lixo/alvos/alvo';
import { aplicarDano } from '#regras/lixo/alvos/tirar-pecas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O ralo da área, que é sempre um só. */
export function raloDe(estado: EstadoDoJogo, area: number): Alvo | undefined {
  return estado.alvos.find((alvo) => alvo.tipo === 'drain' && alvo.area === area);
}

/**
 * Quantas peças ainda faltam limpar para o ralo liberar: o que resta na área, sem contar as do
 * próprio ralo, menos os 10% que podem ficar. Zero quer dizer liberado: assim o último papelzinho
 * perdido não trava ninguém.
 */
export function raloRestanteParaLimpo(estado: EstadoDoJogo, area: number): number {
  const dados = dadosDe(estado);
  const regras = dados.areas[area];
  const estadoDaArea = estado.areas[area];
  const ralo = raloDe(estado, area);
  if (!regras || !estadoDaArea || !ralo) return 0;
  const outros = estadoDaArea.pecasRestantes - ralo.pecasRestantes;
  const total = (dados.totaisDaArea[area] ?? 0) - regras.pecasPorRalo;
  return Math.max(0, outros - Math.floor(total * RALO.abreComParteRestante));
}

/** De 0 a 1, quanto da limpeza que libera o ralo já foi feita. */
export function parteLimpaParaRalo(estado: EstadoDoJogo, area: number): number {
  const dados = dadosDe(estado);
  const total = (dados.totaisDaArea[area] ?? 0) - (dados.areas[area]?.pecasPorRalo ?? 0);
  const precisa = total - Math.floor(total * RALO.abreComParteRestante);
  return precisa > 0 ? 1 - Math.min(1, raloRestanteParaLimpo(estado, area) / precisa) : 1;
}

/** Desentupir usa a regra do monte, mas só depois que a área está quase limpa. */
export function aplicarRalo(
  estado: EstadoDoJogo,
  indice: number,
  potencia: Potencia,
  eventos: EventoDoJogo[],
): number {
  const alvo = estado.alvos[indice];
  if (!alvo) return 0;
  if (raloRestanteParaLimpo(estado, alvo.area) > 0) return 0;
  return aplicarDano(estado, indice, potencia, eventos);
}
