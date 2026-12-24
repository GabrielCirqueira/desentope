// Mede o jogo andando 30 s por uma rota fixa, em cada nível, na placa de vídeo do computador.
// Uso: make medir [T=rótulo]. Roda num Chrome sem janela, para não atrapalhar quem está usando o
// computador; o resultado vai para docs/progresso/relatorios/desempenho-lote-5.md.
import { type ChildProcess, spawn } from 'node:child_process';
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../tests/soak/cdp.ts';

const PORT = 5280;
const GAME_URL = `http://localhost:${PORT}/?nolock&soak`;
const LEVELS = process.env.NIVEIS?.split(',') ?? ['high', 'normal', 'light'];
const LABEL = process.argv[2] ?? 'sem rótulo';
const REPORT = 'docs/progresso/relatorios/desempenho-lote-5.md';
const LOAD_ATTEMPTS = 120;
const WARMUP_MS = 8000;
const ROUTE_SECONDS = 30;
/** Volta pela praça: cada ponto é x e z, em metros. A câmera olha para onde vai. */
const ROUTE = [
  [0, 19],
  [-12, 12],
  [-12, -12],
  [12, -12],
  [12, 12],
  [0, 19],
];
const walk = `new Promise((done) => {
  const route = ${JSON.stringify(ROUTE)};
  const state = window.__game.state;
  const start = performance.now();
  window.__perf.reset();
  const frame = (now) => {
    const t = Math.max(0, Math.min((now - start) / ${ROUTE_SECONDS * 1000}, 0.9999)) * (route.length - 1);
    const [ax, az] = route[Math.floor(t)];
    const [bx, bz] = route[Math.floor(t) + 1];
    const k = t % 1;
    const pose = { x: ax + (bx - ax) * k, z: az + (bz - az) * k,
      yaw: Math.atan2(ax - bx, az - bz), pitch: -0.15 };
    Object.assign(state.player, pose);
    Object.assign(state.previousPlayer, pose);
    if (now - start < ${ROUTE_SECONDS * 1000}) requestAnimationFrame(frame);
    else done(JSON.stringify(window.__perf.report()));
  };
  requestAnimationFrame(frame);
})`;

interface Perf {
  averageFps: number;
  lowFps: number;
  maxDrawCalls: number;
  maxTriangles: number;
}

const serverIsUp = (): Promise<boolean> =>
  fetch(GAME_URL).then(
    () => true,
    () => false,
  );

async function measure(
  page: Awaited<ReturnType<typeof openBrowser>>,
  level: string,
): Promise<string> {
  const settings = JSON.stringify(JSON.stringify({ quality: level }));
  await page.run(`localStorage.setItem('bueiro.settings', ${settings})`);
  // Sem isto, a página antiga ainda responde e a medição cai no meio da troca.
  await page.run('delete window.__game');
  await page.send('Page.navigate', { url: GAME_URL });
  for (let i = 0; i < LOAD_ATTEMPTS && !(await page.run('!!window.__game')); i++) await sleep(500);
  await sleep(WARMUP_MS);
  const raw = await page.run(walk);
  if (typeof raw !== 'string')
    throw new Error(`Nível ${level}: a rota não terminou. ${page.errors[0] ?? ''}`);
  const perf = JSON.parse(raw) as Perf;
  const gpu = await page.run("window.__quality?.gpuName ?? '?'");
  const size = await page.run(
    "(() => { const c = document.querySelector('canvas'); return c.width + '×' + c.height })()",
  );
  const fps = (value: number) => value.toFixed(1);
  console.log(level, fps(perf.averageFps), fps(perf.lowFps), size, gpu);
  return `| ${level} | ${fps(perf.averageFps)} | ${fps(perf.lowFps)} | ${perf.maxTriangles} | ${perf.maxDrawCalls} | ${size} |`;
}

const server: ChildProcess | null = (await serverIsUp())
  ? null
  : spawn('npm', ['run', 'dev'], { stdio: 'ignore', detached: true });
for (let i = 0; i < LOAD_ATTEMPTS && !(await serverIsUp()); i++) await sleep(500);
const page = await openBrowser(GAME_URL);
try {
  await page.send('Page.enable');
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: 1600,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  const rows: string[] = [];
  for (const level of LEVELS) rows.push(await measure(page, level));
  const gpu = await page.run("window.__quality?.gpuName ?? '?'");
  if (!existsSync(REPORT)) writeFileSync(REPORT, '# Desempenho do lote 5\n');
  appendFileSync(
    REPORT,
    `\n## ${LABEL} (${new Date().toLocaleDateString('pt-BR')})\n\nPlaca: ${gpu}. Chrome sem janela, 1600 × 900, ${ROUTE_SECONDS} s pela rota fixa.\n\n| Nível | Quadros | 1% piores | Triângulos | Chamadas | Imagem |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`,
  );
  console.log(`erros no console: ${page.errors.length}`);
} finally {
  page.close();
  // O npm abre o Vite como filho: o grupo inteiro fecha junto.
  if (server?.pid) process.kill(-server.pid);
}
