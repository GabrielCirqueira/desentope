// Fotos do portão da praça nas 4 situações e do mapa da cidade (tópico 185).
// Uso: node scripts/fotos/portao.ts   (o jogo precisa estar rodando em modo de desenvolvimento)
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';

const URL = process.env.GAME_URL ?? 'http://localhost:5280/?nolock&soak';
const PARA_FORA = 'docs/historico/progresso/fotos/lote10-185';
const pagina = await abrirNavegador(URL);
for (let i = 0; i < 100 && !(await pagina.rodar('!!window.__game')); i++) await sleep(300);
await sleep(1500);
await pagina.rodar(
  "[...document.querySelectorAll('button')].find((b) => /novo|jogar/i.test(b.textContent ?? ''))?.click()",
);
await sleep(2500);
mkdirSync(PARA_FORA, { recursive: true });
const foto = async (nome: string): Promise<void> => {
  const reply = (await pagina.enviar('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 86,
  })) as {
    data: string;
  };
  writeFileSync(`${PARA_FORA}/${nome}.jpg`, Buffer.from(reply.data, 'base64'));
};
const set = (codigo: string): Promise<unknown> =>
  pagina.rodar(`(() => { const s = window.__game.estado; ${codigo} })()`);
const ficar = (x: number, giro: number) =>
  set(
    `s.jogador.x = ${x}; s.jogador.z = 0; s.jogador.giro = ${giro}; s.jogadorAnterior = { ...s.jogador };`,
  );

await ficar(21, -Math.PI / 2);
await sleep(1500);
await foto('1-falta-limpar');
await set(
  'for (let i = 0; i < 4; i++) { const a = s.areas[i]; if (a) a.done = true; } s.dinheiro = 100;',
);
await sleep(800);
await foto('2-falta-dinheiro');
await set('s.dinheiro = 7000;');
await sleep(800);
await foto('3-pode-abrir');
await set('s.regioesAbertas = ["market"];');
await sleep(2500);
await foto('4-aberta');
await ficar(-21, Math.PI / 2);
await sleep(1000);
await foto('5-parque-fechado');
await ficar(0, 0);
await pagina.rodar("window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM' }))");
await sleep(800);
await foto('6-mapa');
console.log('erros:', pagina.erros.length, pagina.erros.slice(0, 2).join(' | '));
await pagina.fechar();
