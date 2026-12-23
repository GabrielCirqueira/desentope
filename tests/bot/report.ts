import { LAYERS } from '../../src/config/layers';
import { getLongestWait, type Run } from './bot';

const QUARTER_SECONDS = 15 * 60;

export function formatTime(seconds: number): string {
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  return `${hours}h${minutes}m${String(total % 60).padStart(2, '0')}s`;
}

function purchasesPerQuarter(run: Run): number[] {
  const quarters = Array.from({ length: Math.ceil(run.totalSeconds / QUARTER_SECONDS) }, () => 0);
  for (const time of run.purchaseSeconds) {
    const index = Math.floor(time / QUARTER_SECONDS);
    quarters[index] = (quarters[index] ?? 0) + 1;
  }
  return quarters;
}

export function formatReport(name: string, run: Run): string {
  const layers = run.layerEndSeconds.map((end, index) => {
    const spent = end - (run.layerEndSeconds[index - 1] ?? 0);
    return `  ${index + 1}. ${LAYERS[index]?.id.padEnd(9)} ${formatTime(spent)}  total ${formatTime(end)}`;
  });
  const header = [`${name}: ${formatTime(run.totalSeconds)}`, ...layers];
  if (run.purchaseSeconds.length === 0) return header.join('\n');
  return [
    ...header,
    `  compras: ${run.purchaseSeconds.length}, a cada 15 min: ${purchasesPerQuarter(run).join(' ')}`,
    `  primeira compra: ${formatTime(run.purchaseSeconds[0] ?? 0)}`,
    `  maior espera: ${formatTime(getLongestWait(run))}`,
  ].join('\n');
}
