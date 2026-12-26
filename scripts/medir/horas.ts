// Quatro horas de jogo aceleradas (F45): a memória da última hora tem de ficar perto da segunda.
// Uso: node scripts/medir/horas.ts
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';
import { onWsl, runOnWindows, startServer } from '../comum/chrome-do-windows.ts';
import { GAME_PORT } from '../comum/porta.ts';

const HOURS = 4;
const MINUTES = 10;
const PER_HOUR = 60 / MINUTES;
const LIMIT_SHARE = 0.05;
/** A mesma ordem em todas as horas pares: a segunda e a quarta passam pelos mesmos lugares. */
const ORDER = ['market', 'plaza', 'park', 'plaza'] as const;
/** Partida nova no começo da primeira e da terceira hora: a segunda e a quarta se comparam. */
const FRESH_EVERY = PER_HOUR * 2;
const CURTAIN_MS = 1800;

const average = (list: number[]): number => list.reduce((sum, v) => sum + v, 0) / list.length;

async function runHere(): Promise<void> {
  const page = await openBrowser(`http://localhost:${GAME_PORT}/?nolock&soak&tela=PartidaPraca`);
  const started = Date.now();
  try {
    for (let i = 0; i < 300 && !(await page.run('!!window.__enterRegion')); i++) await sleep(300);
    await sleep(2000);
    await page.run(
      "import('/testes/horas/horas-na-pagina.ts').then((m) => { window.__hours = m.createHours(window.__game); })",
    );
    const heaps: number[] = [];
    console.log('hora de jogo | região | alvos que faltam | memória MB | geometrias | texturas');
    for (let n = 0; n < HOURS * PER_HOUR; n++) {
      if (n % FRESH_EVERY === 0) await page.run('window.__hours.fresh()');
      const seen = (await page.run(`window.__hours.play(${MINUTES * 60})`)) as {
        region: string;
        left: number;
      };
      await page.run('window.__hours.revive()');
      for (let i = 0; i < 3; i++) await page.send('HeapProfiler.collectGarbage');
      const { usedSize } = await page.send('Runtime.getHeapUsage');
      const perf = (await page.run('window.__perf.report()')) as Record<string, number>;
      await page.run('window.__perf.reset()');
      const heap = Number(usedSize) / 1024 / 1024;
      heaps.push(heap);
      const clock = `${Math.floor(((n + 1) * MINUTES) / 60)}h${String(((n + 1) * MINUTES) % 60).padStart(2, '0')}`;
      console.log(
        [clock, seen.region, seen.left, heap.toFixed(1), perf.geometries, perf.textures].join(
          ' | ',
        ),
      );
      await page.run(`window.__enterRegion('${ORDER[n % ORDER.length]}')`);
      await sleep(CURTAIN_MS);
    }
    const second = average(heaps.slice(PER_HOUR, PER_HOUR * 2));
    const last = average(heaps.slice(-PER_HOUR));
    const grown = last / second - 1;
    console.log(
      `segunda hora: ${second.toFixed(1)} MB; última: ${last.toFixed(1)} MB (${(grown * 100).toFixed(1)}%, até ${LIMIT_SHARE * 100}%)`,
    );
    console.log(grown <= LIMIT_SHARE ? 'DENTRO' : 'FORA');
    console.log(
      `relógio: ${Math.round((Date.now() - started) / 60_000)} min; erros no console: ${page.errors.length}`,
    );
    for (const error of page.errors.slice(0, 5)) console.log(error);
  } finally {
    page.close();
  }
}

const server = await startServer();
try {
  if (onWsl) process.exitCode = runOnWindows('scripts/medir/horas.ts', '', []);
  else await runHere();
} finally {
  server?.kill();
}
