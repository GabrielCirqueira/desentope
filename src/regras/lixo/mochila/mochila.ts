// A mochila: quanto leva e quanto cabe.
import type { EstadoDoJogo } from '#regras/partida/estado';

// A mochila guarda quantidade por camada: uma viagem pode misturar valores diferentes.

export function pegarQuantidadeDeMochilas(estado: EstadoDoJogo): number {
  let total = 0;
  for (const quantidade of estado.backpack) total += quantidade;
  return total;
}

export function pegarEspacoLivre(estado: EstadoDoJogo, capacidade: number): number {
  return Math.max(0, capacidade - pegarQuantidadeDeMochilas(estado));
}

export function porEmMochila(estado: EstadoDoJogo, indiceDaArea: number, quantidade: number): void {
  estado.backpack[indiceDaArea] = (estado.backpack[indiceDaArea] ?? 0) + quantidade;
}
