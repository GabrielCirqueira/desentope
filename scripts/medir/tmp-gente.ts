import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
for (const r of ['plaza', 'market', 'park'] as const) { const e = montarEstado({ regiao: r, areas: 0 }); console.log(r, dadosDe(e).consertos.map((c, i) => `${i}:${c.inteiro} ${c.x.toFixed(1)},${c.z.toFixed(1)}`).join(' | ')); }
