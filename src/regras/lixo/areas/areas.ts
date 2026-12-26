// As áreas de uma região e quanto falta em cada uma.
import { PECAS_DO_TOTAL } from '#configuracao/lixo/areas-da-praca';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { type DadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';

export interface EstadoDaArea {
  /** Peças que faltam, pelo peso de cada tipo. */
  pecasRestantes: number;
  /** Alvos que faltam, para saber a hora de dar a área por limpa. */
  alvosRestantes: number;
  /** Pronta: sem alvo, sem raro e sem lodo (sim/area-done). */
  done: boolean;
}

/** Os totais de cada área, calculados uma vez; depois só diminuem. */
export function criarAreas(dados: DadosDaRegiao, alvos: readonly Alvo[]): EstadoDaArea[] {
  const areas: EstadoDaArea[] = dados.centrosDaArea.map(() => ({
    pecasRestantes: 0,
    alvosRestantes: 0,
    done: false,
  }));
  for (const alvo of alvos) {
    const area = areas[alvo.area];
    if (!area) continue;
    area.pecasRestantes += alvo.pecasRestantes * REGRAS_DO_ALVO[alvo.tipo].peso;
    area.alvosRestantes += alvo.pecasRestantes > 0 ? 1 : 0;
  }
  return areas;
}

export const ehAreaLimpa = (estado: EstadoDoJogo, area: number): boolean =>
  estado.areas[area]?.done === true;

export function pegarPecasRestantes(estado: EstadoDoJogo): number {
  let total = 0;
  for (const area of estado.areas) total += area.pecasRestantes;
  return total;
}

export const pegarPecasDoTotal = (): number => PECAS_DO_TOTAL;

/** Em que área da praça baixa está o ponto; -1 no centro, na calçada ou fora. */
export function areaNoPonto(dados: DadosDaRegiao, x: number, z: number): number {
  const meio = dados.meiaAreaEmMetros;
  return dados.centrosDaArea.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= meio && Math.abs(z - cz) <= meio,
  );
}

/** De 0 a 100: quanto da área já foi limpo. */
export function pegarAreaEmPorcentagem(estado: EstadoDoJogo, area: number): number {
  const total = dadosDe(estado).totaisDaArea[area] ?? 1;
  const esquerda = estado.areas[area]?.pecasRestantes ?? total;
  return Math.floor((1 - esquerda / total) * 100);
}
