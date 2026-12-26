import { getLongestWait, type Run } from './robo';

export function formatTime(seconds: number): string {
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  return `${hours}h${minutes}m${String(total % 60).padStart(2, '0')}s`;
}

/** Uma linha por área: quanto durou e em que o tempo foi. */
function formatArea(area: number, seconds: Record<string, number>): string {
  const total = Object.values(seconds).reduce((sum, value) => sum + value, 0);
  const parts = Object.entries(seconds)
    .map(([activity, s]) => `${activity} ${Math.round((100 * s) / total)}`)
    .join(', ');
  return `  área ${area + 1}: ${formatTime(total)} (%: ${parts})`;
}

export function formatReport(name: string, run: Run): string {
  const shares = Object.entries(run.activitySeconds)
    .map(([activity, s]) => `${activity} ${Math.round((100 * s) / run.totalSeconds)}%`)
    .join(', ');
  const levels = Object.entries(run.state.levels)
    .map(([id, level]) => `${id} ${level}`)
    .join(', ');
  return [
    `${name}: ${formatTime(run.totalSeconds)}${run.state.finale.stage === 'done' ? '' : ' (NÃO TERMINOU)'}`,
    `  áreas prontas em: ${run.areaEndSeconds.map(formatTime).join(' ')}`,
    `  tempo: ${shares}`,
    `  compras: ${run.purchaseSeconds.length}; 1ª ${formatTime(run.purchaseSeconds[0] ?? 0)}; maior espera ${formatTime(getLongestWait(run))}`,
    `  maior tempo na mesma ação: ${formatTime(run.longestStreakSeconds)}`,
    `  dinheiro do lodo: ${run.sludgeMoney} (no bolso ao fim: ${run.state.money})`,
    ...run.areaSeconds.map((seconds, area) => formatArea(area, seconds)),
    `  consertos ${run.state.revival.repaired.filter(Boolean).length}/8, lojas ${run.state.revival.shopOpen.filter(Boolean).length}/8, pedidos ${run.state.revival.requestsDone}, gasto em consertos e lojas ${run.revivalSpent} (${Math.round((100 * run.revivalSpent) / Math.max(1, run.revivalSpent + run.purchaseSpent))}% do gasto)`,
    `  níveis no fim: ${levels}`,
  ].join('\n');
}
