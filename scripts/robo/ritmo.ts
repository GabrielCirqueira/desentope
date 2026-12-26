// O ritmo em várias sementes (F41): uma linha por semente, com o que o D1 pede.
// Uso: vite-node scripts/robo/ritmo.ts 1 2 3 (uma ou mais sementes).
import { BOT_TOOL_ORDER } from '#configuracao/partida/metas-de-ritmo';
import { buyWell } from '../../testes/robo/estrategias.ts';
import { getLongestDull, getLongestWait, playCity, playGame } from '../../testes/robo/robo.ts';

const mark = (marks: string[], name: string): number =>
  Number(
    marks
      .find((m) => m.startsWith(`${name} `))
      ?.split(' ')
      .at(-1) ?? Number.NaN,
  );

for (const seed of process.argv.slice(2).map(Number).filter(Boolean)) {
  const clean = playCity(buyWell, seed, false, BOT_TOOL_ORDER);
  const all = playCity(buyWell, seed, true, BOT_TOOL_ORDER);
  const expensive = playGame(buyWell, seed, 'expensive', false, undefined, BOT_TOOL_ORDER);
  const row = {
    seed,
    plazaClean: mark(clean.marks, 'praça'),
    plazaAll: mark(all.marks, 'praça'),
    cityClean: clean.totalSeconds,
    cityAll: all.totalSeconds,
    dull: Math.max(getLongestDull(clean), getLongestDull(all)),
    wait: Math.max(getLongestWait(clean), getLongestWait(all)),
    expensive: expensive.totalSeconds,
  };
  console.log(JSON.stringify(row));
}
