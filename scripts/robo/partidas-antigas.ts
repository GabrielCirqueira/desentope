// As partidas salvas por versões antigas abrem, continuam e terminam no robô (F46).
// Os arquivos de `testes/partidas-antigas/` saíram do robô de cada versão, nas marcas `antes-do-lote-*`.
import { readFileSync } from 'node:fs';
import { LIMITS } from '#aplicacao/partida/armazenamento';
import { BOT_TOOL_ORDER } from '#configuracao/partida/metas-de-ritmo';
import { parseSave } from '#plataforma/partida-salva/conferir';
import { restoreState } from '#regras/partida/partida-salva';
import { buyWell } from '../../testes/robo/estrategias.ts';
import { playGame } from '../../testes/robo/robo.ts';

/** O que a versão antiga mostrava na hora de salvar: arquivo, dinheiro e áreas prontas. */
const SAVES: readonly [string, number, number][] = [
  ['lote-8-comeco', 191, 1],
  ['lote-8-meio', 960, 4],
  ['lote-8-quase-fim', 28_831, 7],
  ['lote-9-comeco', 41, 1],
  ['lote-9-meio', 1819, 4],
  ['lote-9-quase-fim', 60_488, 7],
  ['lote-10-comeco', 41, 1],
  ['lote-10-meio', 1949, 4],
  ['lote-10-quase-fim', 60_236, 7],
];

let bad = 0;
console.log('partida | versão | dinheiro antes → agora | áreas antes → agora | terminou no robô');
for (const [name, money, areas] of SAVES) {
  const text = readFileSync(
    new URL(`../../testes/partidas-antigas/${name}.json`, import.meta.url),
    'utf8',
  );
  const version = /"version":(\d+)/.exec(text)?.[1];
  const snapshot = parseSave(text, LIMITS);
  if (!snapshot) {
    console.log(`${name} | ${version} | NÃO ABRIU`);
    bad++;
    continue;
  }
  const state = restoreState(snapshot);
  const open = { money: state.money, areas: state.areas.filter((area) => area.done).length };
  const run = playGame(
    buyWell,
    state.seed,
    'easy',
    false,
    (fresh) => Object.assign(fresh, state),
    BOT_TOOL_ORDER,
  );
  const ended =
    run.state.finale.stage === 'done' && run.state.areas.every((area) => area.done === true);
  const same = open.money === money && open.areas === areas;
  if (!same || !ended) bad++;
  console.log(
    `${name} | ${version} | ${money} → ${open.money} | ${areas} → ${open.areas} | ${ended ? 'sim' : 'NÃO'}, mais ${Math.round(run.totalSeconds / 60)} min`,
  );
}
console.log(bad ? `${bad} com problema` : 'as 9 certas');
process.exit(bad ? 1 : 0);
