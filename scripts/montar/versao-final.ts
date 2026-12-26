// Abre a versão final e joga nela, sem janela.
//   node scripts/montar/versao-final.ts regioes   a de `dist/`, nas três regiões (F49)
//   node scripts/montar/versao-final.ts linux     a de `dist-linux/`: joga 1 minuto, fecha e reabre (F50)
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { connect, openBrowser } from '../../testes/horas/chrome-sem-janela.ts';
import { onWsl, runOnWindows } from '../comum/chrome-do-windows.ts';
import { BROWSER_PORT, PREVIEW_PORT } from '../comum/porta.ts';

const PLAY_SECONDS = 60;
/** Longe da porta das fotos, que podem estar rodando ao mesmo tempo. */
const PROGRAM_PORT = BROWSER_PORT + 100;
/** A conferência roda onde não há placa de vídeo: o desenho sai pelo processador. */
const SOFTWARE = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
/** Sem placa, só uma imagem pequena chega a andar. */
const SMALL = { width: 240, height: 135, deviceScaleFactor: 1, mobile: false };
const PHOTOS = 'art/ensaios/versao-final';
const SAVE_KEY = 'bueiro.save';

/** Um controle simulado, que não precisa prender o mouse, e a lista do que não carregou. */
const PREPARE = `(() => {
  const pad = { connected: true, id: 'conferencia', index: 0, mapping: 'standard',
    axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  navigator.getGamepads = () => [pad];
  window.__pad = pad;
  window.__missing = [];
  addEventListener('error', (event) => {
    const url = event.target?.src ?? event.target?.href;
    if (url) window.__missing.push(url);
  }, true);
  const original = window.fetch;
  window.fetch = async (...args) => {
    const reply = await original(...args);
    const page = (reply.headers.get('content-type') ?? '').includes('text/html');
    if (!reply.ok || page) window.__missing.push(String(args[0]?.url ?? args[0]));
    return reply;
  };
})()`;

type Page = Awaited<ReturnType<typeof connect>>;

const click = (text: string): string =>
  `(() => { const all = [...document.querySelectorAll('button')].filter((b) => b.offsetParent);
    const found = all.find((b) => b.textContent.trim().toLowerCase().startsWith('${text}'));
    found?.click(); return !!found; })()`;

async function waitFor(page: Page, expression: string, what: string): Promise<void> {
  for (let i = 0; i < 200; i++) {
    if (await page.run(expression)) return;
    await sleep(200);
  }
  await photo(page, 'parou-aqui');
  const seen = await page.run(
    'JSON.stringify({ url: location.href, texto: document.body.innerText.slice(0, 300), falta: window.__missing })',
  );
  throw new Error(`Não apareceu: ${what}. Na tela: ${seen} ${page.errors.join(' ')}`);
}

/** Passa da abertura e aperta um botão do menu. */
async function enter(page: Page, button: string): Promise<void> {
  await waitFor(page, '/aperte qualquer/i.test(document.body.innerText)', 'a abertura');
  // O aviso de que não há placa de vídeo, quando não há.
  await page.run(click('entendi'));
  await page.run(
    "window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }))",
  );
  await page.run('document.body.firstElementChild?.click()');
  await waitFor(page, click(button), `o botão ${button}`);
}

async function photo(page: Page, name: string): Promise<void> {
  const reply = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
  mkdirSync(PHOTOS, { recursive: true });
  writeFileSync(join(PHOTOS, `${name}.jpg`), Buffer.from(String(reply.data), 'base64'));
}

async function reload(page: Page): Promise<void> {
  await page.send('Page.reload');
  await sleep(500);
}

async function walk(page: Page, seconds: number): Promise<void> {
  await page.run(
    '__pad.axes[1] = -0.7; __pad.axes[2] = 0.25; __pad.buttons[7] = { pressed: true, value: 1 }',
  );
  await sleep(seconds * 1000);
  await page.run(
    '__pad.axes[1] = 0; __pad.axes[2] = 0; __pad.buttons[7] = { pressed: false, value: 0 }',
  );
}

async function regions(): Promise<void> {
  const page = await openBrowser('about:blank');
  try {
    await page.send('Page.enable');
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: PREPARE });
    await page.send('Page.navigate', { url: `http://localhost:${PREVIEW_PORT}/` });
    await waitFor(page, "!!document.querySelector('#app')", 'a página');
    for (const [name, file] of [
      ['praça', 'praca'],
      ['feira', 'feira'],
      ['parque', 'parque'],
    ] as const) {
      const save = JSON.stringify(
        JSON.parse(readFileSync(`src/aplicacao/desenvolvimento/partidas/${file}.json`, 'utf8')),
      );
      // Sair da página grava a partida aberta: a troca é feita já na página nova, antes de o jogo ler.
      const swap = await page.send('Page.addScriptToEvaluateOnNewDocument', {
        source: `localStorage.setItem('${SAVE_KEY}', ${JSON.stringify(save)})`,
      });
      await reload(page);
      await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: swap.identifier });
      await enter(page, 'continuar');
      await walk(page, 6);
      await photo(page, file);
      const missing = (await page.run('window.__missing')) as string[];
      console.log(
        `${name}: abriu | arquivos que faltaram: ${missing.length} | erros: ${page.errors.length}`,
      );
      for (const line of [...missing, ...page.errors]) console.log(`  ${line}`);
      if (missing.length + page.errors.length > 0) process.exitCode = 1;
    }
  } finally {
    page.close();
  }
}

/** Abre o programa montado, com a pasta de partida num lugar temporário. */
async function openProgram(home: string) {
  const program = spawn(
    resolve('dist-linux/simulador-de-gari/simulador-de-gari'),
    [
      '--ozone-platform=headless',
      '--mute-audio',
      ...SOFTWARE,
      `--remote-debugging-port=${PROGRAM_PORT}`,
    ],
    { env: { ...process.env, XDG_CONFIG_HOME: home }, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const log: string[] = [];
  program.stdout.on('data', (data) => log.push(String(data)));
  program.stderr.on('data', (data) => log.push(String(data)));
  const ended = new Promise<number | null>((done) => program.on('exit', done));
  process.on('exit', () => program.kill());
  try {
    const page = await connect(PROGRAM_PORT);
    await page.send('Page.enable');
    await page.send('Emulation.setDeviceMetricsOverride', SMALL);
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: PREPARE });
    await reload(page);
    return { page, log, ended };
  } catch (error) {
    program.kill();
    throw new Error(`O programa não abriu:\n${log.join('')}`, { cause: error });
  }
}

const READ_SAVE = `(() => { const s = JSON.parse(localStorage.getItem('${SAVE_KEY}'));
  return s && { dinheiro: Math.round(s.money * 100) / 100, segundos: Math.round(s.playSeconds),
    pecas: s.targets.reduce((sum, t) => sum + t[0], 0) }; })()`;

async function linux(): Promise<void> {
  const home = mkdtempSync(join(tmpdir(), 'gari-'));
  const first = await openProgram(home);
  await enter(first.page, 'começar');
  // Qualquer tecla pula o voo do começo.
  await sleep(1500);
  await first.page.run("window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }))");
  console.log('abriu e começou uma partida');
  await walk(first.page, PLAY_SECONDS);
  console.log('andou e limpou');
  await photo(first.page, 'linux-1-jogando');
  // Fechar a janela é o que a pessoa faz: o jogo grava ao sair.
  await first.page.run("window.dispatchEvent(new Event('pagehide'))");
  await sleep(500);
  const saved = JSON.stringify(await first.page.run(READ_SAVE));
  await first.page.run('setTimeout(() => window.close(), 50)');
  console.log(`jogou ${PLAY_SECONDS} s e fechou, saída ${await first.ended} | gravado: ${saved}`);

  const second = await openProgram(home);
  await enter(second.page, 'continuar');
  const again = JSON.stringify(await second.page.run(READ_SAVE));
  await sleep(4000);
  await photo(second.page, 'linux-2-reaberto');
  const missing = [
    ...((await first.log) as string[]).filter((line) => line.includes('não encontrado')),
    ...((await second.page.run('window.__missing')) as string[]),
  ];
  const errors = [...first.page.errors, ...second.page.errors];
  await second.page.run('setTimeout(() => window.close(), 50)');
  await second.ended;
  console.log(`reabriu: ${again} | mesma partida: ${again === saved ? 'sim' : 'NÃO'}`);
  console.log(`arquivos que faltaram: ${missing.length} | erros: ${errors.length}`);
  for (const line of [...missing, ...errors]) console.log(`  ${line}`);
  if (again !== saved || missing.length + errors.length > 0) process.exitCode = 1;
}

const mode = process.argv[2];
if (mode === 'linux') await linux();
else if (onWsl) {
  const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview'], {
    stdio: 'ignore',
  });
  await sleep(2000);
  process.exitCode = runOnWindows('scripts/montar/versao-final.ts', 'regioes');
  server.kill();
} else await regions();
process.exit();
