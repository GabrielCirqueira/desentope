// Passa da abertura, anda e fotografa, no programa montado ou no navegador.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import type { ligar } from '../../testes/horas/chrome-sem-janela.ts';

const FOTOS = 'art/ensaios/versao-final';

/** Um controle simulado, que não precisa prender o mouse, e a lista do que não carregou. */
export const PREPARAR = `(() => {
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

type Pagina = Awaited<ReturnType<typeof ligar>>;

const clique = (texto: string): string =>
  `(() => { const all = [...document.querySelectorAll('button')].filter((b) => b.offsetParent);
    const found = all.find((b) => b.textContent.trim().toLowerCase().startsWith('${texto}'));
    found?.click(); return !!found; })()`;

export async function esperar(pagina: Pagina, expression: string, que: string): Promise<void> {
  for (let i = 0; i < 200; i++) {
    if (await pagina.rodar(expression)) return;
    await sleep(200);
  }
  await foto(pagina, 'parou-aqui');
  const visto = await pagina.rodar(
    'JSON.stringify({ url: location.href, texto: document.body.innerText.slice(0, 300), falta: window.__missing })',
  );
  throw new Error(`Não apareceu: ${que}. Na tela: ${visto} ${pagina.erros.join(' ')}`);
}

/** Passa da abertura e aperta um botão do menu. */
export async function entrar(pagina: Pagina, botao: string): Promise<void> {
  await esperar(pagina, '/aperte qualquer/i.test(document.body.innerText)', 'a abertura');
  // O aviso de que não há placa de vídeo, quando não há.
  await pagina.rodar(clique('entendi'));
  await pagina.rodar(
    "window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }))",
  );
  await pagina.rodar('document.body.firstElementChild?.click()');
  await esperar(pagina, clique(botao), `o botão ${botao}`);
}

export async function foto(pagina: Pagina, nome: string): Promise<void> {
  const reply = await pagina.enviar('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
  mkdirSync(FOTOS, { recursive: true });
  writeFileSync(join(FOTOS, `${nome}.jpg`), Buffer.from(String(reply.data), 'base64'));
}

export async function recarregar(pagina: Pagina): Promise<void> {
  await pagina.enviar('Page.reload');
  await sleep(500);
}

export async function andar(pagina: Pagina, segundos: number): Promise<void> {
  await pagina.rodar(
    '__pad.axes[1] = -0.7; __pad.axes[2] = 0.25; __pad.buttons[7] = { pressed: true, value: 1 }',
  );
  await sleep(segundos * 1000);
  await pagina.rodar(
    '__pad.axes[1] = 0; __pad.axes[2] = 0; __pad.buttons[7] = { pressed: false, value: 0 }',
  );
}
