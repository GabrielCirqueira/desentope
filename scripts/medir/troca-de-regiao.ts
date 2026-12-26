// Troca de região 50 vezes (F44): a cena e a memória no fim têm de ficar iguais às da 5ª troca.
// Uso: node scripts/medir/troca-de-regiao.ts
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';
import { onWsl, runOnWindows, startServer } from '../comum/chrome-do-windows.ts';
import { GAME_PORT } from '../comum/porta.ts';

const SWITCHES = 50;
const FIRST = 5;
const ORDER = ['market', 'plaza', 'park', 'plaza'] as const;
const LIMIT_SECONDS = 1.5;
const LIMIT_MB = 2;
const REST_MS = 1200;

type Page = Awaited<ReturnType<typeof openBrowser>>;

/** Dispara a troca e conta até a região nova já ter sido desenhada. */
const SWITCH = (region: string): string => `new Promise((done) => {
  const start = performance.now();
  window.__enterRegion('${region}');
  const look = () => window.__game.state.region === '${region}'
    ? requestAnimationFrame(() => requestAnimationFrame(() => done((performance.now() - start) / 1000)))
    : requestAnimationFrame(look);
  look();
})`;

async function weigh(page: Page) {
  for (let i = 0; i < 3; i++) await page.send('HeapProfiler.collectGarbage');
  const heap = await page.send('Runtime.getHeapUsage');
  const seen = (await page.run('window.__perf.report()')) as {
    geometries: number;
    textures: number;
  };
  const megabytes = Number(heap.usedSize) / 1024 / 1024;
  return { megabytes, geometries: seen.geometries, textures: seen.textures };
}

type Weight = Awaited<ReturnType<typeof weigh>>;

function judge(before: Weight, after: Weight, worst: number): void {
  const grown = after.megabytes - before.megabytes;
  console.log('troca | geometrias | texturas | memória MB');
  for (const [name, w] of [
    [`${FIRST}ª`, before],
    [`${SWITCHES - 1}ª`, after],
  ] as const)
    console.log(`${name} | ${w.geometries} | ${w.textures} | ${w.megabytes.toFixed(1)}`);
  const same = before.geometries === after.geometries && before.textures === after.textures;
  console.log(`memória a mais: ${grown.toFixed(2)} MB (até ${LIMIT_MB})`);
  console.log(`troca mais lenta: ${worst.toFixed(2)} s (até ${LIMIT_SECONDS})`);
  console.log(same && grown <= LIMIT_MB && worst <= LIMIT_SECONDS ? 'DENTRO' : 'FORA');
}

async function runHere(): Promise<void> {
  const page = await openBrowser(`http://localhost:${GAME_PORT}/?nolock&soak&tela=PartidaParque`);
  try {
    for (let i = 0; i < 300 && !(await page.run('!!window.__enterRegion')); i++) await sleep(300);
    await sleep(3000);
    await page.run(SWITCH('plaza'));
    await sleep(REST_MS);
    const seconds: number[] = [];
    const weights: Weight[] = [];
    // Pesa sempre na mesma região: a 5ª e a 49ª da ordem caem na feira.
    for (let n = 1; n <= SWITCHES; n++) {
      seconds.push(Number(await page.run(SWITCH(ORDER[(n - 1) % ORDER.length] ?? 'plaza'))));
      await sleep(REST_MS);
      if (n === FIRST || n === SWITCHES - 1) weights.push(await weigh(page));
    }
    const [before, after] = weights;
    if (before && after) judge(before, after, Math.max(...seconds));
    console.log(`trocas: ${seconds.length}; erros no console: ${page.errors.length}`);
  } finally {
    page.close();
  }
}

const server = await startServer();
try {
  if (onWsl) process.exitCode = runOnWindows('scripts/medir/troca-de-regiao.ts', '', []);
  else await runHere();
} finally {
  server?.kill();
}
