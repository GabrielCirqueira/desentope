// Entra na feira e no parque, tira uma foto de cada e mede 50 idas e voltas (tópico 184).
// Uso: node scripts/fotos/regioes.ts   (o jogo precisa estar rodando em modo de desenvolvimento)
// O Chrome abre com --js-flags=--expose-gc: o coletor de lixo é forçado antes de cada medida.
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';

const URL = process.env.GAME_URL ?? 'http://localhost:5280/?nolock&soak';
const OUT = process.env.FOTOS_OUT ?? 'docs/historico/progresso/fotos/lote10-184';
const TRIPS = 50;
const CURTAIN_MS = 1400;
const SETTLE_MS = 1200;
const AT = 6;
const page = await openBrowser(URL, ['--js-flags=--expose-gc']);
for (let i = 0; i < 100 && !(await page.run('!!window.__game')); i++) await sleep(300);
await sleep(1500);
await page.run(
  "[...document.querySelectorAll('button')].find((b) => /novo|jogar/i.test(b.textContent ?? ''))?.click()",
);
await sleep(2500);
// Abre as duas regiões (só para a conferência).
await page.run(`(() => { const s = window.__game.state; s.money = 1e6;
  for (const a of s.areas) a.done = true; s.regionProgress.market = 3; })()`);
await page.run('window.__plazaAreas = structuredClone(window.__game.state.areas)');
mkdirSync(OUT, { recursive: true });

const shot = async (name: string): Promise<void> => {
  const reply = (await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 })) as {
    data: string;
  };
  writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(reply.data, 'base64'));
};
const enter = async (region: string): Promise<number> => {
  const t0 = Date.now();
  await page.run(`window.__enterRegion('${region}')`);
  for (let i = 0; i < 80 && (await page.run('window.__game.state.region')) !== region; i++)
    await sleep(50);
  return Date.now() - t0;
};
const memory = async (): Promise<string> => {
  await page.run('window.gc?.()');
  const heap = Number(await page.run('performance.memory.usedJSHeapSize')) / 1e6;
  const m = (await page.run('JSON.stringify(window.__memory())')) as string;
  return `${m} heap ${heap.toFixed(1)} MB`;
};

await shot('0-praca');
console.log(`feira entrou em ${await enter('market')} ms (até o estado mudar)`);
await sleep(CURTAIN_MS + SETTLE_MS);
console.log(`região: ${await page.run('window.__game.state.region')}`);
await shot('1-feira');
// O parque abre com 3 áreas prontas da feira: como a feira ainda não tem áreas, faltam de mentira.
await page.run(
  'window.__game.state.areas = window.__plazaAreas.slice(0, 3); window.__game.state.money = 1e6; window.__game.state.regionsOpen = ["market", "park"]',
);
console.log(`parque entrou em ${await enter('park')} ms`);
await sleep(CURTAIN_MS + SETTLE_MS);
await shot('2-parque');

let atFive = '';
const ordem: string[] = [];
for (let n = 1; n <= TRIPS; n++) {
  const target = n % 2 === 1 ? 'plaza' : 'market';
  // Número par = na feira: a 6ª e a 50ª troca são comparáveis.
  await enter(target);
  await sleep(CURTAIN_MS);
  ordem.push(String(await page.run('window.__game.state.region')));
  if (n === AT) atFive = await memory();
  if (n % 10 === 0) console.log(`troca ${n}: ${await memory()}`);
}
console.log(`6ª troca : ${atFive}`);
console.log(`50ª troca: ${await memory()}`);
console.log(`ordem certa: ${ordem.every((r, i) => r === (i % 2 === 0 ? 'plaza' : 'market'))}`);
console.log(`erros: ${page.errors.length} ${page.errors.slice(0, 3).join(' | ')}`);
page.close();
