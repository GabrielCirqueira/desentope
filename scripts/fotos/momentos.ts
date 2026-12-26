// Fotografa os momentos do jogo num Chrome sem janela e monta uma página com tudo.
// Uso: make momentos [T=101] [SO=monte,ralo]   (sobe o servidor se ele não estiver no ar)
import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';

const BASE = 'http://localhost:5280/?nolock&soak';
const OUT = `docs/historico/progresso/fotos/lote-6/${process.argv[2] || '101'}`;
const ONLY = process.env.SO ? process.env.SO.split(',') : undefined;
const BOOT_ATTEMPTS = 120;
const SETTLE_MS = 6000;
type Page = Awaited<ReturnType<typeof openBrowser>>;

/**
 * Segura o botão em todo passo das regras. Mandar de fora não serve: com o desenho lento cada
 * quadro roda vários passos, e só um receberia o comando.
 */
const holdButton = (each = '') => `const step = g.step;
  g.step = (dt) => { ${each} g.dispatch({ type: 'use' }); step(dt); };`;

/** Põe a pessoa a `back` metros do alvo, mirando o centro dele, e segura o botão. */
const holdOn = (kind: string, back: number, centerMeters: number) => `(() => {
  const g = window.__game;
  const t = g.state.targets.find((x) => x.kind === '${kind}' && x.area === 0 && x.piecesLeft > 0);
  const p = { x: t.x, y: t.y, z: t.z + ${back}, yaw: 0,
    pitch: Math.atan2(${centerMeters} - 1.6, ${back}) };
  Object.assign(g.state.player, p); Object.assign(g.state.previousPlayer, p);
  ${holdButton()}
  return t.index;
})()`;

interface Moment {
  name: string;
  query: string;
  /** Roda uma vez, antes da primeira foto. */
  script?: string;
  /** Roda antes de cada foto, a partir da segunda. */
  between?: string;
  shots?: number;
  everyMs?: number;
  /** Grava um vídeo com estes segundos, em vez de fotos soltas. */
  videoSeconds?: number;
}

/** Anda para o norte limpando e vira de um lado para o outro, para se ver o peso da ferramenta. */
const walkAndWipe = `(() => {
  const g = window.__game;
  let t = 0;
  // Em volta do ralo da primeira área, onde o lodo é fino.
  const d = g.state.targets.find((x) => x.kind === 'drain' && x.area === 0);
  ${holdButton(`t += dt;
    const p = { x: d.x + 4 + Math.sin(t * 0.9) * 1.5, z: d.z + 6 - t * 1.1,
      yaw: Math.sin(t * 1.9) * 0.4, pitch: -0.6 };
    Object.assign(g.state.player, p); Object.assign(g.state.previousPlayer, p);`)}
})()`;

const gestures: Moment[] = [0, 1, 3, 5, 7, 9].map((level) => ({
  name: `gesto-${level}`,
  query: `tamanho=${level}&forca=5`,
  script: walkAndWipe,
  videoSeconds: 10,
}));

const clean = [0, 25, 50, 75, 100].flatMap((percent): Moment[] => [
  { name: `limpo-${percent}-partida`, query: `limpo=${percent}` },
  { name: `limpo-${percent}-alto`, query: `limpo=${percent}&camera=top` },
]);

const MOMENTS: Moment[] = [
  ...clean,
  ...gestures,
  { name: 'monte', query: 'forca=5', script: holdOn('pile', 2.2, 0.6), shots: 8, everyMs: 450 },
  { name: 'grande', query: 'forca=7', script: holdOn('big', 2.2, 0.6), shots: 6, everyMs: 700 },
  {
    name: 'ralo',
    query: 'areas=0.99&forca=4',
    script: holdOn('drain', 2.2, 0.05),
    shots: 8,
    everyMs: 300,
  },
  {
    name: 'ferramenta',
    query: 'dinheiro=900000',
    between: "window.__game.perform({ type: 'buyUpgrade', upgrade: 'size' })",
    shots: 10,
    everyMs: 1500,
  },
];

async function screenshot(page: Page, file: string): Promise<void> {
  const reply = (await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })) as {
    data: string;
  };
  writeFileSync(file, Buffer.from(reply.data, 'base64'));
}

/** Fotos em sequência, no ritmo que der, juntadas pelo ffmpeg no mesmo tempo real. */
async function record(page: Page, name: string, seconds: number): Promise<void> {
  const folder = mkdtempSync(join(tmpdir(), 'video-'));
  const start = Date.now();
  let frames = 0;
  while (Date.now() - start < seconds * 1000) {
    await screenshot(page, join(folder, `${String(frames++).padStart(4, '0')}.jpg`));
  }
  const rate = String((frames / (Date.now() - start)) * 1000);
  const input = ['-y', '-loglevel', 'error', '-framerate', rate, '-i', join(folder, '%04d.jpg')];
  execFileSync('ffmpeg', [...input, '-pix_fmt', 'yuv420p', `${OUT}/${name}.mp4`]);
  // A foto do meio fica ao lado, para olhar sem abrir o vídeo.
  execFileSync('cp', [
    join(folder, `${String(frames >> 1).padStart(4, '0')}.jpg`),
    `${OUT}/${name}.jpg`,
  ]);
  rmSync(folder, { recursive: true, force: true });
}

async function capture(page: Page, moment: Moment): Promise<void> {
  await page.run('delete window.__game');
  await page.send('Page.navigate', { url: `${BASE}&${moment.query}` });
  for (let i = 0; i < BOOT_ATTEMPTS && !(await page.run('!!window.__game')); i++) await sleep(300);
  await sleep(SETTLE_MS);
  if (moment.script) await page.run(moment.script);
  if (moment.videoSeconds) return record(page, moment.name, moment.videoSeconds);
  const shots = moment.shots ?? 1;
  for (let i = 0; i < shots; i++) {
    if (i > 0 && moment.between) await page.run(moment.between);
    if (i > 0 || moment.script) await sleep(moment.everyMs ?? 0);
    const suffix = shots > 1 ? `-${String(i + 1).padStart(2, '0')}` : '';
    await screenshot(page, `${OUT}/${moment.name}${suffix}.jpg`);
  }
}

function writeGallery(): void {
  const images = readdirSync(OUT)
    .filter((file) => file.endsWith('.jpg') || file.endsWith('.mp4'))
    .sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }))
    .map(
      (file) =>
        `<figure><img src="${file}" loading="lazy"><figcaption>${file}</figcaption></figure>`,
    );
  const style =
    'body{background:#111;color:#ddd;font:14px sans-serif;display:flex;flex-wrap:wrap;gap:8px}figure{margin:0;width:420px}img,video{width:100%}';
  writeFileSync(
    `${OUT}/index.html`,
    `<meta charset="utf-8"><style>${style}</style>${images.join('\n')}`,
  );
}

const serverIsUp = (): Promise<boolean> =>
  fetch(BASE).then(
    () => true,
    () => false,
  );

mkdirSync(OUT, { recursive: true });
const server: ChildProcess | null = (await serverIsUp())
  ? null
  : spawn('npm', ['run', 'dev'], { stdio: 'ignore', detached: true });
for (let i = 0; i < BOOT_ATTEMPTS && !(await serverIsUp()); i++) await sleep(500);
const page = await openBrowser(BASE);
try {
  await page.send('Page.enable');
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  for (const moment of MOMENTS) {
    if (ONLY && !ONLY.some((name) => moment.name.startsWith(name))) continue;
    await capture(page, moment);
    console.log(moment.name);
  }
  writeGallery();
  console.log(`erros no console: ${page.errors.length}`, page.errors.slice(0, 3));
} finally {
  page.close();
  if (server?.pid) process.kill(-server.pid);
}
