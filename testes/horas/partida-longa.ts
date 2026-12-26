// Partida automática longa no jogo de verdade, anotando memória e quadros.
// Precisa do servidor de desenvolvimento (`make dev`).
// Uso: SOAK_MINUTES=180 SOAK_SPEED=1 SOAK_SAMPLE_MINUTES=10 npm run soak
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from './chrome-sem-janela.ts';

const minutes = Number(process.env.SOAK_MINUTES ?? 180);
const speed = Number(process.env.SOAK_SPEED ?? 1);
const sampleMinutes = Number(process.env.SOAK_SAMPLE_MINUTES ?? 10);
const url = process.env.SOAK_URL ?? 'http://localhost:5280/?nolock&soak';

const PROBE_WARMUP_MS = 5000;
const PROBE_MS = 15_000;

const browser = await openBrowser(url);
try {
  for (let i = 0; i < 200 && !(await browser.run('!!window.__game')); i++) await sleep(300);
  await browser.run(`import('/testes/horas/robo-na-pagina.ts').then((driver) => {
    window.__driver = driver;
  })`);
  /** Quadros na cena fixa, para saber se o jogo ficou mais lento com as horas. */
  const probe = async (label: string): Promise<void> => {
    await browser.run('window.__driver.showProbeScene(window.__game)');
    await sleep(PROBE_WARMUP_MS);
    await browser.run('window.__perf.reset()');
    await sleep(PROBE_MS);
    const report = (await browser.run('window.__perf.report()')) as Record<string, number>;
    console.log(`cena fixa ${label}: ${report.averageFps?.toFixed(1)} fps`);
    await browser.run('window.__driver.resume()');
  };
  await browser.run(`window.__soak = window.__driver.startSoak(window.__game, ${speed})`);
  await probe('no começo');
  console.log(
    'min | partida | camada | tempo de jogo | fps | 1% piores | heap MB | nós | geom | tex | programas',
  );
  for (let at = sampleMinutes; at <= minutes; at += sampleMinutes) {
    await browser.run('window.__perf.reset()');
    await sleep(sampleMinutes * 60_000);
    await browser.send('HeapProfiler.collectGarbage');
    const heap = await browser.send('Runtime.getHeapUsage');
    const sample = (await browser.run(`({ game: window.__soak(), perf: window.__perf.report(),
      nodes: document.getElementsByTagName('*').length })`)) as {
      game: { games: number; layer: number; playSeconds: number };
      perf: { averageFps: number; lowFps: number; geometries: number; textures: number };
      nodes: number;
    };
    const { game, perf, nodes } = sample;
    const megabytes = (Number(heap.usedSize) / 1024 / 1024).toFixed(1);
    console.log(
      [
        at,
        game.games,
        game.layer,
        game.playSeconds,
        perf.averageFps.toFixed(0),
        perf.lowFps.toFixed(0),
        megabytes,
        nodes,
        perf.geometries,
        perf.textures,
        await browser.run('window.__programs?.() ?? 0'),
      ].join(' | '),
    );
  }
  await probe('no fim');
  console.log(`erros: ${browser.errors.length}`);
  for (const error of browser.errors.slice(0, 5)) console.log(error);
  process.exitCode = browser.errors.length ? 1 : 0;
} finally {
  browser.close();
}
