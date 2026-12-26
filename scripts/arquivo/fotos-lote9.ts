// Fotos do lote 9: consertos e portas de loja, antes, no meio e depois da troca.
// Uso: GAME_URL=... node scripts/arquivo/fotos-lote9.ts <pasta>   (o jogo precisa estar rodando)
// Chrome: CHROME=caminho do navegador. Sem placa de vídeo: ANGLE=d3d11-warp.
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';

const URL = process.env.GAME_URL ?? 'http://localhost:5280/?nolock&soak';
const topic = process.argv[2] ?? 'lote9';
const OUT = `docs/historico/progresso/fotos/${topic}`;
const SETTLE_MS = 1200;
const SHOT_WAIT_MS = 400;

type Page = Awaited<ReturnType<typeof abrirNavegador>>;

const boot = async (page: Page): Promise<void> => {
  for (let i = 0; i < 100 && !(await page.rodar('!!window.__game')); i++) await sleep(300);
  await sleep(SETTLE_MS);
  await page.rodar(
    "[...document.querySelectorAll('button')].find((b) => /novo|jogar/i.test(b.textContent ?? ''))?.click()",
  );
  await sleep(SETTLE_MS * 2);
};

const shot = async (page: Page, name: string): Promise<void> => {
  const reply = (await page.enviar('Page.captureScreenshot', { format: 'jpeg', quality: 86 })) as {
    data: string;
  };
  writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(reply.data, 'base64'));
};

/** Põe a pessoa num lugar e olha para um ponto. */
const look = async (page: Page, x: number, z: number, toX: number, toZ: number): Promise<void> => {
  const yaw = Math.atan2(-(toX - x), -(toZ - z));
  await page.rodar(`(() => { const g = window.__game; const p = g.state.player;
    Object.assign(p, { x: ${x}, z: ${z}, yaw: ${yaw}, pitch: -0.12 });
    Object.assign(g.state.previousPlayer, p); g.step(1 / 60); })()`);
};

const revival = (page: Page, code: string) =>
  page.rodar(`(() => { const r = window.__game.state.revival; ${code} })()`);

mkdirSync(OUT, { recursive: true });
const page = await abrirNavegador(URL);
await page.enviar('Emulation.setDeviceMetricsOverride', {
  width: 1920,
  height: 1080,
  deviceScaleFactor: 1,
  mobile: false,
});
await boot(page);
// Banco quebrado, de frente.
await look(page, 3.8, 8.2, 3.8, 11.2);
await sleep(SETTLE_MS);
await shot(page, '1-banco-quebrado');
await revival(page, 'r.repaired[0] = true;');
await sleep(SHOT_WAIT_MS / 2);
await shot(page, '2-banco-trocando');
await sleep(SETTLE_MS);
await shot(page, '3-banco-inteiro');
// A fonte, no canto da área 8.
await revival(page, 'r.repaired.fill(true);');
await look(page, 15.5, 6.5, 15.5, 11.5);
await sleep(SETTLE_MS);
await shot(page, '4-fonte-inteira');
// A porta da padaria, em cinco momentos.
await look(page, 0, 22, 0, 30);
await sleep(SETTLE_MS);
await shot(page, '5-padaria-fechada');
await revival(page, 'r.shopPlanks[0] = 2;');
await sleep(SETTLE_MS);
await shot(page, '6-padaria-tabuas');
await revival(
  page,
  "r.shopPlanks[0] = 3; r.holdKind = 'shop'; r.holdIndex = 0; r.holdSeconds = 0.45;",
);
await sleep(SETTLE_MS);
await shot(page, '7-padaria-porta-subindo');
await revival(page, "r.shopOpen[0] = true; r.holdKind = 'none';");
await sleep(SETTLE_MS);
await shot(page, '8-padaria-aberta');
await revival(page, 'r.shopOpen.fill(true); r.shopPlanks.fill(3);');
await look(page, 0, 8, 0, -30);
await sleep(SETTLE_MS);
await shot(page, '9-praca-8-lojas');
// Moradores e avisos.
await revival(page, 'r.shopOpen.fill(true); r.shopPlanks.fill(3);');
await page.rodar('window.__game.state.playSeconds = 300; window.__game.step(1 / 60);');
await look(page, -8, 22, -8, 17);
await sleep(SETTLE_MS);
await shot(page, '10-dona-cida');
await look(page, -2.5, 20, -2.5, 26.5);
await revival(page, 'r.repaired.fill(true);');
await sleep(SETTLE_MS);
await shot(page, '11-padeiro-na-porta');
console.log(`${OUT}: erros no console: ${page.erros.length}`);
page.fechar();
