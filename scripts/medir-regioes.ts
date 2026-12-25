// Troca de região 50 vezes (tópico 184): a memória no fim tem de ficar igual à da 5ª troca.
// Uso: node scripts/medir-regioes.ts   (o jogo precisa estar rodando em modo de desenvolvimento)
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../tests/soak/cdp.ts';

const URL = process.env.GAME_URL ?? 'http://localhost:5280/?nolock&soak';
const SWITCHES = 50;
const CURTAIN_MS = 1000;
const page = await openBrowser(URL);
for (let i = 0; i < 100 && !(await page.run('!!window.__game')); i++) await sleep(300);
await sleep(1500);
await page.run(
  "[...document.querySelectorAll('button')].find((b) => /novo|jogar/i.test(b.textContent ?? ''))?.click()",
);
await sleep(2500);
// Abre a feira: 4 áreas prontas e dinheiro (só para a conferência).
await page.run(`(() => { const s = window.__game.state; s.money = 100000;
  for (let i = 0; i < 4; i++) s.areas[i].done = true; })()`);
const heap = async (): Promise<number> =>
  Number(await page.run('performance.memory.usedJSHeapSize')) / 1e6;
const t0 = Date.now();
const where: string[] = [];
let atFifth = 0;
for (let n = 1; n <= SWITCHES; n++) {
  const target = n % 2 === 1 ? 'market' : 'plaza';
  await page.run(`window.__enterRegion('${target}')`);
  await sleep(CURTAIN_MS);
  where.push(String(await page.run('window.__game.state.region')));
  if (n === 5) atFifth = await heap();
}
const last = await heap();
const ok = where.every((r, i) => r === (i % 2 === 0 ? 'market' : 'plaza'));
console.log(`trocas: ${SWITCHES}, ordem certa: ${ok}, em ${(Date.now() - t0) / 1000}s`);
console.log(`memória: 5ª troca ${atFifth.toFixed(1)} MB, última ${last.toFixed(1)} MB`);
console.log(
  `dinheiro: ${await page.run('window.__game.state.money')}, areas: ${await page.run('window.__game.state.areas.length')}`,
);
console.log(`erros no console: ${page.errors.length}`);
page.close();
