// Cinco ordens de compra das ferramentas, e a rota cara (F40, tópicos 158 e 178).
import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { buyWell } from '../../testes/robo/estrategias.ts';
import { formatTime } from '../../testes/robo/relatorio.ts';
import { playGame, type Run } from '../../testes/robo/robo.ts';

const ORDERS: Record<string, readonly GariToolId[]> = {
  'mais barata primeiro': ['rake', 'grabber', 'shovel', 'hook', 'hose', 'axe', 'sledgehammer'],
  'pá antes de tudo': ['shovel', 'hook', 'hose', 'rake', 'grabber', 'axe', 'sledgehammer'],
  'mais cara primeiro': ['sledgehammer', 'axe', 'hose', 'hook', 'shovel', 'grabber', 'rake'],
  'gancho antes da pá': ['hook', 'shovel', 'rake', 'hose', 'grabber', 'sledgehammer', 'axe'],
  'sem machado nem marreta até o fim': [
    'hose',
    'rake',
    'hook',
    'grabber',
    'shovel',
    'axe',
    'sledgehammer',
  ],
};

let bad = 0;
const report = (name: string, run: Run): void => {
  const done = run.state.finale.stage === 'done';
  if (!done) bad++;
  const areas = run.state.areas.filter((area) => area.done).length;
  console.log(
    `${name}: ${formatTime(run.totalSeconds)}${done ? '' : ` (NÃO TERMINOU, ${areas} áreas, $${Math.round(run.state.money)})`} | ferramentas ${Object.keys(run.state.tools.levels).join(' ')}`,
  );
};

for (const [name, order] of Object.entries(ORDERS)) {
  report(name, playGame(buyWell, 1, 'easy', false, undefined, order));
}
const expensive = playGame(buyWell, 1, 'expensive');
report('rota expensive (ferramentas já dadas)', expensive);
if (expensive.totalSeconds < 100 * 60) bad++;
process.exit(bad ? 1 : 0);
