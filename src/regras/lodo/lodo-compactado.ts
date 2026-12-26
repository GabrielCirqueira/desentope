// O lodo no arquivo: poucos níveis por casa, comprimidos por repetição.
import { SLUDGE } from '#configuracao/lodo/lodo';
import type { Target } from '#regras/lixo/alvos/alvos';
import { createSludge, recount, type Sludge } from '#regras/lodo/lodo';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

const RADIX = 36;
const toLevel = (value: number): number => Math.ceil((value * SLUDGE.savedLevels) / SLUDGE.full);
const toValue = (level: number): number => Math.round((level * SLUDGE.full) / SLUDGE.savedLevels);

/** Trechos "nível + quantas casas" (em base 36), separados por ponto. */
export function encodeSludge(sludge: Sludge): string {
  const parts: string[] = [];
  let level = toLevel(sludge.cells[0] ?? 0);
  let run = 0;
  for (const value of sludge.cells) {
    const next = toLevel(value);
    if (next !== level) {
      parts.push(`${level}${run.toString(RADIX)}`);
      level = next;
      run = 0;
    }
    run += 1;
  }
  parts.push(`${level}${run.toString(RADIX)}`);
  return parts.join('.');
}

/** Um texto vazio ou que não fecha a grade deixa a praça toda suja. */
export function decodeSludge(data: RegionData, text: string, targets: readonly Target[]): Sludge {
  const sludge = createSludge(data, targets);
  const cells = new Uint8Array(sludge.cells.length);
  let at = 0;
  for (const part of text.split('.')) {
    const level = Number(part[0]);
    const run = Number.parseInt(part.slice(1), RADIX);
    if (!(level <= SLUDGE.savedLevels) || !(run > 0) || at + run > cells.length) return sludge;
    cells.fill(toValue(level), at, at + run);
    at += run;
  }
  if (at !== cells.length) return sludge;
  sludge.cells.set(cells);
  recount(sludge);
  return sludge;
}
