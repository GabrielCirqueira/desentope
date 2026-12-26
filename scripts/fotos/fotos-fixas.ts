// Tira 8 fotos fixas da praça em 1920 × 1080 e guarda em docs/historico/progresso/fotos/<tópico>/.
// Uso: make fotos T=61   (o jogo precisa estar rodando: make dev-navegador)
// Chrome: CHROME=caminho do navegador. Sem placa de vídeo: ANGLE=d3d11-warp.
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';

const URL = process.env.GAME_URL ?? 'http://localhost:5280/?nolock&soak';
const topic = process.argv[2] ?? 'sem-topico';
const OUT = process.env.FOTOS_OUT ?? `docs/historico/progresso/fotos/${topic}`;
const BOOT_ATTEMPTS = 100;
const BOOT_WAIT_MS = 300;
const SETTLE_MS = 1500;
const PITCH_DOWN = -1.25;

interface View {
  name: string;
  x: number;
  z: number;
  yaw: number;
  pitch: number;
}

// Os ângulos seguem a câmera do jogo: yaw 0 olha para -Z (para o centro da praça).
const VIEWS: View[] = [
  { name: '1-partida', x: 0, z: 19.2, yaw: 0, pitch: 0 },
  { name: '2-na-agua', x: 0, z: 6, yaw: 0, pitch: -0.05 },
  { name: '3-predios', x: 0, z: -14, yaw: Math.PI, pitch: 0.05 },
  { name: '4-contra-o-sol', x: 6, z: 8, yaw: -Math.PI / 2.4, pitch: 0.2 },
  { name: '5-piso', x: 8, z: 12, yaw: 0.6, pitch: PITCH_DOWN },
  { name: '6-cacamba', x: -4, z: 19, yaw: -0.5, pitch: -0.1 },
  { name: '7-centro', x: 5, z: 2, yaw: Math.PI / 2, pitch: -0.1 },
];

const boot = async (page: Awaited<ReturnType<typeof openBrowser>>): Promise<void> => {
  for (let i = 0; i < BOOT_ATTEMPTS && !(await page.run('!!window.__game')); i++) {
    await sleep(BOOT_WAIT_MS);
  }
  await sleep(SETTLE_MS);
  await page.run(
    "[...document.querySelectorAll('button')].find((b) => /novo|jogar/i.test(b.textContent ?? ''))?.click()",
  );
  await sleep(SETTLE_MS * 2);
};

const shot = async (page: Awaited<ReturnType<typeof openBrowser>>, name: string) => {
  const reply = (await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })) as {
    data: string;
  };
  writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(reply.data, 'base64'));
};

mkdirSync(OUT, { recursive: true });
const page = await openBrowser(URL);
await page.send('Emulation.setDeviceMetricsOverride', {
  width: 1920,
  height: 1080,
  deviceScaleFactor: 1,
  mobile: false,
});
await boot(page);
for (const view of VIEWS) {
  await page.run(`(() => { const g = window.__game; const p = g.state.player;
    Object.assign(p, { x: ${view.x}, z: ${view.z}, yaw: ${view.yaw}, pitch: ${view.pitch} });
    Object.assign(g.state.previousPlayer, p); g.step(1 / 60); })()`);
  await sleep(SETTLE_MS);
  await shot(page, view.name);
}
// Vista de cima: a câmera fixa de conferência.
await page.send('Page.navigate', { url: `${URL}&camera=top` });
await boot(page);
await shot(page, '8-de-cima');
console.log(`quality`, await page.run('JSON.stringify(window.__quality)'));
console.log(`${VIEWS.length + 1} fotos em ${OUT}. Erros no console: ${page.errors.length}`);
page.close();
