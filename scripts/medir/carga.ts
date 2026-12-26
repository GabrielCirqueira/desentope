// Quanto demora para abrir uma partida salva em cada região (F43). Uso: node scripts/medir/carga.ts
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';
import { onWsl, runOnWindows, startServer } from '../comum/chrome-do-windows.ts';
import { GAME_PORT } from '../comum/porta.ts';

const BASE = `http://localhost:${GAME_PORT}/?nolock&soak`;
const REGIONS = ['plaza', 'market', 'park'] as const;
const TIMES = 5;
const POLL_MS = 100;

type Page = Awaited<ReturnType<typeof openBrowser>>;

async function open(page: Page, url: string, ready: string): Promise<void> {
  await page.run('delete window.__game; delete window.__palco');
  await page.send('Page.navigate', { url });
  for (let i = 0; i < 1200 && !(await page.run(ready)); i++) await sleep(POLL_MS);
}

async function measure(page: Page, region: string): Promise<number> {
  await open(page, `${BASE}&palco`, '!!window.__palco');
  await page.run(`window.__palco.montar({ regiao: '${region}', limpo: 50 })`);
  const seconds: number[] = [];
  for (let i = 0; i < TIMES; i++) {
    await open(page, BASE, '!!window.__game');
    seconds.push(Number(await page.run('performance.now()')) / 1000);
  }
  return seconds.sort((a, b) => a - b)[Math.floor(TIMES / 2)] ?? 0;
}

async function runHere(): Promise<void> {
  const page = await openBrowser(BASE);
  try {
    await page.send('Page.enable');
    let plaza = 0;
    for (const region of REGIONS) {
      const seconds = await measure(page, region);
      plaza ||= seconds;
      console.log(
        `abrir em ${region}: ${seconds.toFixed(2)} s (${(seconds / plaza).toFixed(2)}× a praça)`,
      );
    }
    console.log(`erros no console: ${page.errors.length}`);
  } finally {
    page.close();
  }
}

const server = await startServer();
try {
  if (onWsl) process.exitCode = runOnWindows('scripts/medir/carga.ts', '', []);
  else await runHere();
} finally {
  server?.kill();
}
