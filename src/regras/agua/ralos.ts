// O ralo de cada área: quando libera.
import { RALO } from '#configuracao/lixo/tipos-de-alvo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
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
