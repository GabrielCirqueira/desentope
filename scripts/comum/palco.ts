// Abre o jogo no palco de provas (F01) e devolve o que os roteiros de `scripts/provas/itens/` usam.
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import type { Receita } from '#aplicacao/desenvolvimento/palco';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';
import { GAME_PORT } from './porta.ts';

const URL = `http://localhost:${GAME_PORT}/?nolock&soak&palco`;
const SIZE = { width: 1280, height: 720 };
const LOAD_ATTEMPTS = 300;

interface Evaluated {
  result?: { value?: unknown };
  exceptionDetails?: { text?: string; exception?: { description?: string } };
}

export type Palco = Awaited<ReturnType<typeof abrirPalco>>;

/** `inicio`: código que roda na página antes do jogo, a cada abertura. */
export async function abrirPalco(
  folder: string,
  query = '',
  inicio = '',
  chrome: { flags?: readonly string[]; port?: number } = {},
) {
  mkdirSync(folder, { recursive: true });
  const page = await openBrowser('about:blank', chrome.flags, chrome.port);
  await page.send('Emulation.setDeviceMetricsOverride', {
    ...SIZE,
    deviceScaleFactor: 1,
    mobile: false,
  });
  if (inicio) {
    await page.send('Page.enable', {});
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: inicio });
  }
  /** Roda na página e estoura aqui se estourar lá. */
  const rodar = async (code: string): Promise<unknown> => {
    const reply = (await page.send('Runtime.evaluate', {
      expression: code,
      awaitPromise: true,
      returnByValue: true,
    })) as Evaluated;
    if (reply.exceptionDetails) {
      const { exception, text } = reply.exceptionDetails;
      throw new Error(`${exception?.description ?? text}\n  em: ${code.slice(0, 200)}`);
    }
    return reply.result?.value;
  };
  const esperar = async (): Promise<void> => {
    for (let i = 0; i < LOAD_ATTEMPTS; i++) {
      if (await rodar('!!window.__palco')) return;
      await sleep(200);
    }
    throw new Error('O palco não abriu. O jogo carregou?');
  };
  const abrir = async (extra = query): Promise<void> => {
    await page.send('Page.navigate', { url: URL + extra });
    await sleep(500);
    await esperar();
  };
  await abrir();
  const chamar = (name: string, ...args: unknown[]) =>
    rodar(`window.__palco.${name}(${args.map((arg) => JSON.stringify(arg)).join(', ')})`);
  return {
    rodar,
    abrir,
    /** `ajuste` é o texto de uma função `(s) => { ... }` que mexe no estado antes de gravar. */
    montar: (recipe: Omit<Receita, 'ajuste'> = {}, ajuste = '() => {}') =>
      rodar(`window.__palco.montar({ ...${JSON.stringify(recipe)}, ajuste: ${ajuste} })`),
    passo: (count = 1) => chamar('passo', count),
    segundos: (seconds: number) => chamar('passo', Math.round(seconds * 60)),
    tecla: (code: string, ms?: number) => chamar('tecla', code, ms),
    segurar: (code: string) => chamar('segurar', code),
    soltar: (code: string) => chamar('soltar', code),
    olharPara: (id: unknown, meters: number, side = 0) => chamar('olharPara', id, meters, side),
    /** Passa quadros, sem ir e voltar até a página, até a condição valer. Devolve se valeu. */
    ate: (condition: string, maxSteps = 6000) =>
      rodar(
        `((s) => { for (let i = 0; i < ${maxSteps}; i++) { if (${condition}) return true; window.__palco.passo(1); } return false; })(window.__palco.estado)`,
      ),
    /** Lê do estado: `estado('s.money')`. */
    estado: (code: string) => rodar(`((s) => (${code}))(window.__palco.estado)`),
    /** A tela como está, em texto base64. */
    async capturar(format: 'webp' | 'jpeg', quality: number): Promise<string> {
      const shot = await page.send('Page.captureScreenshot', { format, quality });
      return String(shot.data);
    },
    async foto(name: string): Promise<void> {
      await chamar('foto', name);
      // As transições da interface são do navegador, e não do jogo: dá tempo de assentarem.
      await sleep(350);
      const shot = (await page.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 88,
      })) as { data: string };
      writeFileSync(`${folder}/${name}.jpg`, Buffer.from(shot.data, 'base64'));
      console.log(`foto ${name}`);
    },
    erros: page.errors,
    fechar: page.close,
  };
}
