// O mínimo para mandar num Chrome sem janela, sem biblioteca.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { BROWSER_PORT } from '../../scripts/comum/porta.ts';

const PORT = BROWSER_PORT;
const ATTEMPTS = 50;

interface Reply {
  id?: number;
  method?: string;
  result?: Record<string, unknown>;
  params?: { exceptionDetails?: { exception?: { description?: string } } };
}

async function findPage(port: number): Promise<string> {
  for (let i = 0; i < ATTEMPTS; i++) {
    await sleep(200);
    const list = await fetch(`http://127.0.0.1:${port}/json/list`)
      .then(
        (response) => response.json() as Promise<{ type: string; webSocketDebuggerUrl: string }[]>,
      )
      .catch(() => []);
    const page = list.find((target) => target.type === 'page');
    if (page) return page.webSocketDebuggerUrl;
  }
  throw new Error('O Chrome não abriu. Confira a variável CHROME.');
}

export async function openBrowser(url: string, flags: readonly string[] = [], port = PORT) {
  const profile = mkdtempSync(join(tmpdir(), 'soak-'));
  const chrome = spawn(
    process.env.CHROME ?? 'google-chrome',
    [
      ...['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`],
      ...[
        `--use-angle=${process.env.ANGLE ?? 'gl'}`,
        '--enable-gpu',
        '--ignore-gpu-blocklist',
        '--window-size=1920,1080',
      ],
      ...flags,
      ...['--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'],
    ],
    { stdio: 'ignore' },
  );
  const page = await connect(port);
  await page.send('Page.navigate', { url });
  const close = () => {
    // O Chrome pode ainda estar gravando no perfil: tenta de novo em vez de cair.
    chrome.on('exit', () => {
      try {
        rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
      } catch (error) {
        // Sobra uma pasta temporária; não vale derrubar a medição por isso.
        console.warn(`Perfil temporário não apagado: ${profile}`, error);
      }
    });
    chrome.kill();
  };
  return { ...page, close };
}

/** Liga na página de um navegador que já está aberto com a porta de comando. */
export async function connect(port = PORT) {
  const socket = new WebSocket(await findPage(port));
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  let id = 0;
  const waiting = new Map<number, (result: Record<string, unknown>) => void>();
  const errors: string[] = [];
  socket.onmessage = ({ data }) => {
    const reply = JSON.parse(String(data)) as Reply;
    if (reply.id) waiting.get(reply.id)?.(reply.result ?? {});
    const details = reply.params?.exceptionDetails;
    if (reply.method === 'Runtime.exceptionThrown') {
      errors.push(details?.exception?.description ?? 'erro sem descrição');
    }
  };
  const send = (method: string, params: object = {}) =>
    new Promise<Record<string, unknown>>((resolve) => {
      waiting.set(++id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
  /** Roda uma expressão na página e devolve o valor. */
  const run = async (expression: string): Promise<unknown> => {
    const options = { expression, awaitPromise: true, returnByValue: true };
    const reply = await send('Runtime.evaluate', options);
    return (reply.result as { value?: unknown } | undefined)?.value;
  };
  await send('Runtime.enable');
  return { send, run, errors };
}
