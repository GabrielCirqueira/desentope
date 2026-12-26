// Fotos do portão da praça nas 4 situações e do mapa da cidade (tópico 185).
// Uso: node scripts/fotos/portao.ts   (o jogo precisa estar rodando em modo de desenvolvimento)
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';

const URL = process.env.GAME_URL ?? 'http://localhost:5280/?nolock&soak';
const OUT = 'docs/historico/progresso/fotos/lote10-185';
const page = await openBrowser(URL);
for (let i = 0; i < 100 && !(await page.run('!!window.__game')); i++) await sleep(300);
await sleep(1500);
await page.run(
  "[...document.querySelectorAll('button')].find((b) => /novo|jogar/i.test(b.textContent ?? ''))?.click()",
);
await sleep(2500);
mkdirSync(OUT, { recursive: true });
const shot = async (name: string): Promise<void> => {
  const reply = (await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 })) as {
    data: string;
  };
  writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(reply.data, 'base64'));
};
const set = (code: string): Promise<unknown> =>
  page.run(`(() => { const s = window.__game.state; ${code} })()`);
const stand = (x: number, yaw: number) =>
  set(
    `s.player.x = ${x}; s.player.z = 0; s.player.yaw = ${yaw}; s.previousPlayer = { ...s.player };`,
  );

await stand(21, -Math.PI / 2);
await sleep(1500);
await shot('1-falta-limpar');
await set(
  'for (let i = 0; i < 4; i++) { const a = s.areas[i]; if (a) a.done = true; } s.money = 100;',
);
await sleep(800);
await shot('2-falta-dinheiro');
await set('s.money = 7000;');
await sleep(800);
await shot('3-pode-abrir');
await set('s.regionsOpen = ["market"];');
await sleep(2500);
await shot('4-aberta');
await stand(-21, Math.PI / 2);
await sleep(1000);
await shot('5-parque-fechado');
await stand(0, 0);
await page.run("window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM' }))");
await sleep(800);
await shot('6-mapa');
console.log('erros:', page.errors.length, page.errors.slice(0, 2).join(' | '));
await page.close();
