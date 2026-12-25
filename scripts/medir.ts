// Mede o jogo andando 30 s por uma rota fixa, em cada nível, na placa de vídeo do computador.
// Uso: make medir [T=rótulo]. Roda num Chrome sem janela, para não atrapalhar quem está usando o
// computador; o resultado vai para docs/progresso/relatorios/desempenho-lote-7.md.
// `SEMUI=1` esconde a interface com a tecla H; o botão fica segurado, com o contador caindo.
import { type ChildProcess, spawn } from 'node:child_process';
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../tests/soak/cdp.ts';

const PORT = 5280;
// `TELA_DEV=PartidaParque` mede a feira ou o parque (as partidas prontas de `app/dev-screens.ts`).
const GAME_URL = `http://localhost:${PORT}/?nolock&soak${process.env.TELA_DEV ? `&tela=${process.env.TELA_DEV}` : ''}`;
const LEVELS = process.env.NIVEIS?.split(',') ?? ['high', 'normal', 'light'];
const LABEL = process.argv[2] ?? 'sem rótulo';
const REPORT = 'docs/progresso/relatorios/desempenho-lote-7.md';
/** Sem o teto do monitor: o número mostra a folga, e não só se chegou a 60. */
const UNCAPPED = ['--disable-gpu-vsync', '--disable-frame-rate-limit'];
/** `TETO=1` mede como quem joga vê: no ritmo do monitor e sem esperar a placa a cada quadro. */
const CAPPED = process.env.TETO === '1';
const [WIDTH, HEIGHT] = (process.env.TELA ?? '1600x900').split('x').map(Number);
/** Desenho por software não é a placa de ninguém: a medição não vale. */
const SOFTWARE = /llvmpipe|swiftshader/i;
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
  const times = [];
  let last = 0;
  const route = ${JSON.stringify(ROUTE)};
  const state = window.__game.state;
  const start = performance.now();
  window.__perf.reset();
  // Limpando o caminho todo, para o contador e as barras mudarem.
  const g = window.__game;
  const step = g.step;
  g.step = (dt) => { g.dispatch({ type: 'use' }); step(dt); };
  if (${process.env.SEMUI === '1'}) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyH' }));
  const frame = () => {
    if (!${CAPPED}) window.__sync();
    const now = performance.now();
    if (last) times.push(now - last);
    last = now;
    const t = Math.max(0, Math.min((now - start) / ${ROUTE_SECONDS * 1000}, 0.9999)) * (route.length - 1);
    const [ax, az] = route[Math.floor(t)];
    const [bx, bz] = route[Math.floor(t) + 1];
    const k = t % 1;
    const pose = { x: ax + (bx - ax) * k, z: az + (bz - az) * k,
      yaw: Math.atan2(ax - bx, az - bz), pitch: -0.15 };
    Object.assign(state.player, pose);
    Object.assign(state.previousPlayer, pose);
    if (now - start < ${ROUTE_SECONDS * 1000}) requestAnimationFrame(frame);
    else {
      times.sort((a, b) => a - b);
      const at = (share) => times[Math.floor((times.length - 1) * share)];
      done(JSON.stringify({ ...window.__perf.report(), medianMs: at(0.5), p95Ms: at(0.95),
        p99Ms: at(0.99), programs: window.__programs?.() ?? 0 }));
    }
  };
  requestAnimationFrame(frame);
})`;

interface Perf {
  medianMs: number;
  p95Ms: number;
  p99Ms: number;
  programs: number;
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
  const loaded = await page.run('window.__programs()');
  const raw = await page.run(walk);
  if (typeof raw !== 'string')
    throw new Error(`Nível ${level}: a rota não terminou. ${page.errors[0] ?? ''}`);
  const perf = JSON.parse(raw) as Perf;
  const gpu = await page.run("window.__quality?.gpuName ?? '?'");
  const size = await page.run(
    "(() => { const c = document.querySelector('canvas'); return c.width + '×' + c.height })()",
  );
  if (SOFTWARE.test(String(gpu))) throw new Error(`Desenho por software (${gpu}): não vale`);
  const ms = (value: number) => value.toFixed(1);
  const cells = [level, ms(perf.medianMs), ms(perf.p95Ms), ms(perf.p99Ms)];
  cells.push(ms(1000 / perf.medianMs), String(perf.maxTriangles), String(perf.maxDrawCalls));
  // Material compilado no meio do jogo é engasgo: os dois números têm de ser iguais.
  cells.push(`${loaded}→${perf.programs}`, String(size));
  console.log(cells.join('  '));
  return `| ${cells.join(' | ')} |`;
}

const server: ChildProcess | null = (await serverIsUp())
  ? null
  : spawn('npm', ['run', 'dev'], { stdio: 'ignore', detached: true });
for (let i = 0; i < LOAD_ATTEMPTS && !(await serverIsUp()); i++) await sleep(500);
const page = await openBrowser(GAME_URL, CAPPED ? [] : UNCAPPED);
try {
  await page.send('Page.enable');
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: WIDTH,
    height: HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  });
  const rows: string[] = [];
  for (const level of LEVELS) rows.push(await measure(page, level));
  const gpu = await page.run("window.__quality?.gpuName ?? '?'");
  if (!existsSync(REPORT)) writeFileSync(REPORT, '# Desempenho do lote 7\n');
  appendFileSync(
    REPORT,
    `\n## ${LABEL} (${new Date().toLocaleDateString('pt-BR')})\n\nPlaca: ${gpu}. Chrome sem janela, ${CAPPED ? 'no ritmo do monitor' : 'sem teto, esperando a placa a cada quadro'}, ${WIDTH} × ${HEIGHT}, ${ROUTE_SECONDS} s pela rota fixa.\n\n| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |\n|---|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`,
  );
  console.log(`erros no console: ${page.errors.length}`);
} finally {
  page.close();
  // O npm abre o Vite como filho: o grupo inteiro fecha junto.
  if (server?.pid) process.kill(-server.pid);
}
