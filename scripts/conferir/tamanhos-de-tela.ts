// Abre cada tela em 6 tamanhos e 4 escalas num Chrome sem janela e procura corte e sobreposição.
// Uso: make tamanhos [T=HudMonte,Pausa] [FOTOS=1]
import { type ChildProcess, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';

const BASE = 'http://localhost:5280/?nolock&soak';
const OUT = 'docs/historico/progresso/fotos/lote-7/133';
const BOOT_ATTEMPTS = 120;
const SETTLE_MS = 2000;
const SIZES = [
  [1280, 720],
  [1280, 800],
  [1600, 900],
  [1920, 1080],
  [2560, 1440],
  [2560, 1080],
] as const;
/** As escalas são conferidas no menor tamanho. */
const SCALES = [0.5, 1.2, 1.4];
const SCREENS = [
  'Main',
  'MenuPrimeira',
  'NovaFaxina',
  'Pausa',
  'Progresso',
  'Progresso-raros',
  'Progresso-conquistas',
  'Opcoes',
  'Opcoes-imagem',
  'Opcoes-jogo',
  'Opcoes-acessibilidade',
  'Ajuda',
  'Ajuda-controle',
  'Creditos',
  'Final',
  'Avisos',
  'Melhorias',
  'Abertura',
  'Clique',
  'HudInicio',
  'HudMonte',
  'HudCheia',
  'HudCartoes',
  'HudRaro',
  'HudArea',
  'HudVenda',
];

/** Roda dentro da página. */
const CHECK = `(() => {
  const found = [];
  const shown = (el) => {
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
    }
    return el.getBoundingClientRect().width > 0;
  };
  const name = (el) => (el.className || el.tagName) + ' "' + el.textContent.trim().slice(0, 24) + '"';
  for (const el of document.querySelectorAll('#app button, #app h1, #app h2, #app p, #app span, #app dt, #app dd, #app b')) {
    if (!shown(el) || !el.textContent.trim() || el.closest('.lama')) continue;
    const r = el.getBoundingClientRect();
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) found.push('cortado: ' + name(el));
  }
  for (const el of document.querySelectorAll('.progress-body, .options-body, .help-body, .quadro')) {
    if (shown(el) && !el.classList.contains('progress-body') && el.scrollHeight > el.clientHeight + 2) found.push('rola: ' + el.className);
  }
  const blocks = ['.contador', '.achados', '.dica', '.vagas', '.mochila', '.acao', '.bolsa', '.quick-cards', '.faixa']
    .flatMap((selector) => [...document.querySelectorAll('.hud ' + selector)])
    .filter((el) => shown(el) && el.textContent.trim());
  for (let i = 0; i < blocks.length; i++) {
    for (let j = i + 1; j < blocks.length; j++) {
      const a = blocks[i].getBoundingClientRect();
      const b = blocks[j].getBoundingClientRect();
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 2 && y > 2) found.push('sobrepõe: ' + blocks[i].className + ' x ' + blocks[j].className);
    }
  }
  return [...new Set(found)];
})()`;

const serverIsUp = (): Promise<boolean> =>
  fetch(BASE).then(
    () => true,
    () => false,
  );

mkdirSync(OUT, { recursive: true });
const server: ChildProcess | null = (await serverIsUp())
  ? null
  : spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { stdio: 'ignore' });
for (let i = 0; i < BOOT_ATTEMPTS && !(await serverIsUp()); i++) await sleep(500);
const page = await openBrowser(BASE);
const problems: string[] = [];

const resize = (width: number, height: number) =>
  page.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });

const check = async (label: string): Promise<void> => {
  const found = (await page.run(CHECK)) as string[];
  for (const item of found) problems.push(`${label}: ${item}`);
};

try {
  await page.send('Page.enable');
  const names = process.env.T ? process.env.T.split(',') : SCREENS;
  for (const name of names) {
    await resize(...SIZES[0]);
    await page.run('delete window.__ready');
    await page.send('Page.navigate', { url: `${BASE}&tela=${name}` });
    for (let i = 0; i < BOOT_ATTEMPTS && !(await page.run('!!window.__ready')); i++)
      await sleep(300);
    await sleep(SETTLE_MS);
    for (const [width, height] of SIZES) {
      await resize(width, height);
      await sleep(400);
      await check(`${name} ${width}x${height}`);
    }
    await resize(...SIZES[0]);
    for (const scale of SCALES) {
      await page.run(`document.documentElement.style.setProperty('--escala', '${scale}');
        document.documentElement.toggleAttribute('data-big', ${scale > 1.3});`);
      await sleep(400);
      await check(`${name} escala ${scale}`);
      if (process.env.FOTOS && scale === 1.4) {
        const reply = (await page.send('Page.captureScreenshot', { format: 'jpeg' })) as {
          data: string;
        };
        writeFileSync(`${OUT}/${name}-140.jpg`, Buffer.from(reply.data, 'base64'));
      }
    }
    console.log(name);
  }
  writeFileSync(`${OUT}/conferencia.txt`, `${problems.join('\n') || 'nada'}\n`);
  console.log(`${problems.length} problemas`);
  console.log(problems.slice(0, 80).join('\n'));
  console.log(`erros no console: ${page.errors.length}`, page.errors.slice(0, 3));
} finally {
  page.close();
  server?.kill();
}
