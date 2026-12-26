import { WASH } from '#configuracao/lixo/tipos-de-alvo';
import { washProgress } from '#regras/ferramentas/mangueira/lavar';
import type { Target } from '#regras/lixo/alvos/alvos';
import { type RegionData, regionData } from '#regras/regioes/dados-da-regiao';

const PLAZA = regionData('plaza');

/** O tamanho da mancha: encolhe das bordas para o centro, até `minScale`, enquanto sai. */
export function dirtScale(target: Target, data: RegionData = PLAZA): number {
  return 1 - (1 - WASH.minScale) * Math.min(1, washProgress(data, target));
}

/** Manchas que acabaram de sair: somem em `vanishSeconds`, saindo do tamanho em que ficaram. */
export function createDirtFade() {
  const left = new Map<number, number>();
  return {
    start(index: number): void {
      left.set(index, WASH.vanishSeconds);
    },
    active: (index: number): boolean => left.has(index),
    /** O tamanho de uma mancha que está sumindo, ou null se ela não está. */
    scale(index: number): number | null {
      const seconds = left.get(index);
      return seconds === undefined ? null : WASH.minScale * (seconds / WASH.vanishSeconds);
    },
    update(dtSeconds: number): void {
      for (const [index, seconds] of left) {
        if (seconds - dtSeconds <= 0) left.delete(index);
        else left.set(index, seconds - dtSeconds);
      }
    },
    clear(): void {
      left.clear();
    },
  };
}

export type DirtFade = ReturnType<typeof createDirtFade>;
