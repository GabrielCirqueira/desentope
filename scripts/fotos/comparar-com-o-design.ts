// Fotografa o jogo num Chrome sem janela e põe cada tela ao lado da foto do design.
// Uso: make comparar [T=HudMonte,Pausa] [O=121]   (jogo à esquerda, design à direita)
import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';

const BASE = 'http://localhost:5280/?nolock&soak';
const DESIGN = 'art/design/fotos';
const OUT = `docs/historico/progresso/fotos/lote-7/${process.env.O || 'comparar'}`;
const BOOT_ATTEMPTS = 120;
const SETTLE_MS = 3000;
/** Folhas de referência: não são telas do jogo. */
const SKIP = /^(Capa|Compartilhar|Heroi|Logo|Pecas|Textos|HudMapa|HudPecas|HudTextos)/;

const names = process.env.T
  ? process.env.T.split(',')
  : readdirSync(DESIGN)
      .map((file) => file.replace('.jpg', ''))
      .filter((name) => !SKIP.test(name));

const serverIsUp = (): Promise<boolean> =>
  fetch(BASE).then(
    () => true,
    () => false,
  );

mkdirSync(OUT, { recursive: true });
// O Vite direto, sem o npm no meio: assim encerrar o processo encerra o servidor.
const server: ChildProcess | null = (await serverIsUp())
  ? null
  : spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { stdio: 'ignore' });
for (let i = 0; i < BOOT_ATTEMPTS && !(await serverIsUp()); i++) await sleep(500);
const page = await openBrowser(BASE);
try {
  await page.send('Page.enable');
  const size = { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false };
  await page.send('Emulation.setDeviceMetricsOverride', size);
  for (const name of names) {
    await page.run('delete window.__ready');
    await page.send('Page.navigate', { url: `${BASE}&tela=${name}` });
    for (let i = 0; i < BOOT_ATTEMPTS && !(await page.run('!!window.__ready')); i++)
      await sleep(300);
    await sleep(SETTLE_MS);
    const reply = (await page.send('Page.captureScreenshot', { format: 'png' })) as {
      data: string;
    };
    const shot = `/tmp/comparar-${process.pid}.png`;
    writeFileSync(shot, Buffer.from(reply.data, 'base64'));
    // Sem foto no design, sai só o jogo, no mesmo tamanho.
    const design = `${DESIGN}/${name}.jpg`;
    const paired = existsSync(design);
    const filter = paired
      ? '[0]scale=800:450,pad=806:450:0:0:red[a];[1]scale=800:450[b];[a][b]hstack,format=yuvj420p'
      : 'scale=800:450,format=yuvj420p';
    const inputs = paired ? ['-i', shot, '-i', design] : ['-i', shot];
    const output = ['-filter_complex', filter, '-q:v', '4', `${OUT}/${name}.jpg`];
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, ...output]);
    console.log(name);
  }
  const images = readdirSync(OUT)
    .filter((file) => file.endsWith('.jpg'))
    .map((file) => `<figure><img src="${file}"><figcaption>${file}</figcaption></figure>`);
  const style =
    'body{background:#111;color:#ddd;font:14px sans-serif}figure{margin:0 0 18px}img{max-width:100%}';
  writeFileSync(
    `${OUT}/index.html`,
    `<meta charset="utf-8"><style>${style}</style><p>Esquerda: jogo. Direita: design.</p>${images.join('\n')}`,
  );
  console.log(`erros no console: ${page.errors.length}`, page.errors.slice(0, 3));
} finally {
  page.close();
  server?.kill();
}
