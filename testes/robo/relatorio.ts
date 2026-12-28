// O resumo de uma partida do robô, em texto.

import { type Corrida, pegarMaiorEspera } from './corrida';

export function formatarTempo(segundos: number): string {
  const total = Math.round(segundos);
  const horas = Math.floor(total / 3600);
  const minutos = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  return `${horas}h${minutos}m${String(total % 60).padStart(2, '0')}s`;
}

/** Uma linha por área: quanto durou e em que o tempo foi. */
function formatarArea(area: number, segundos: Record<string, number>): string {
  const total = Object.values(segundos).reduce((soma, valor) => soma + valor, 0);
  const partes = Object.entries(segundos)
    .map(([atividade, s]) => `${atividade} ${Math.round((100 * s) / total)}`)
    .join(', ');
  return `  área ${area + 1}: ${formatarTempo(total)} (%: ${partes})`;
}

export function formatarRelatorio(nome: string, rodar: Corrida): string {
  const shares = Object.entries(rodar.atividadeEmSegundos)
    .map(([atividade, s]) => `${atividade} ${Math.round((100 * s) / rodar.totalEmSegundos)}%`)
    .join(', ');
  const niveis = Object.entries(rodar.estado.niveis)
    .map(([id, nivel]) => `${id} ${nivel}`)
    .join(', ');
  return [
    `${nome}: ${formatarTempo(rodar.totalEmSegundos)}${rodar.estado.finale.etapa === 'done' ? '' : ' (NÃO TERMINOU)'}`,
    `  áreas prontas em: ${rodar.fimDaAreaEmSegundos.map(formatarTempo).join(' ')}`,
    `  tempo: ${shares}`,
    `  compras: ${rodar.compraEmSegundos.length}; 1ª ${formatarTempo(rodar.compraEmSegundos[0] ?? 0)}; maior espera ${formatarTempo(pegarMaiorEspera(rodar))}`,
    `  maior tempo na mesma ação: ${formatarTempo(rodar.maiorSequenciaEmSegundos)}`,
    `  dinheiro do lodo: ${rodar.dinheiroDoLodo} (no bolso ao fim: ${rodar.estado.dinheiro})`,
    `  Pegador liberado em ${formatarTempo(rodar.pegadorLiberadoEmSegundos ?? 0)}; vendas na Feira: ${rodar.feira.vendas}, uma a cada ${Math.round(rodar.feira.segundos / Math.max(1, rodar.feira.vendas))} s`,
    ...rodar.areaEmSegundos.map((segundos, area) => formatarArea(area, segundos)),
    `  consertos ${rodar.estado.reabertura.consertado.filter(Boolean).length}/8, lojas ${rodar.estado.reabertura.shopOpen.filter(Boolean).length}/8, pedidos ${rodar.estado.reabertura.pedidosProntos}, gasto em consertos e lojas ${rodar.reaberturaGasta} (${Math.round((100 * rodar.reaberturaGasta) / Math.max(1, rodar.reaberturaGasta + rodar.compraGasta))}% do gasto)`,
    `  níveis no fim: ${niveis}`,
  ].join('\n');
}
