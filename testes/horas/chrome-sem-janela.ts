// O mínimo para mandar num Chrome sem janela, sem biblioteca.
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { PORTA_DO_CHROME } from '../../scripts/comum/porta.ts';

const PORTA = PORTA_DO_CHROME;
const TENTATIVAS = 50;

interface Reply {
  id?: number;
  method?: string;
  result?: Record<string, unknown>;
  params?: { exceptionDetails?: { exception?: { description?: string } } };
}

async function acharPagina(port: number): Promise<string> {
  for (let i = 0; i < TENTATIVAS; i++) {
    await sleep(200);
    const lista = await fetch(`http://127.0.0.1:${port}/json/list`)
      .then(
        (resposta) => resposta.json() as Promise<{ type: string; webSocketDebuggerUrl: string }[]>,
      )
      .catch(() => []);
    const pagina = lista.find((alvo) => alvo.type === 'page');
    if (pagina) return pagina.webSocketDebuggerUrl;
  }
  throw new Error('O Chrome não abriu. Confira a variável CHROME.');
}

/** O início do nome das pastas de perfil que este arquivo cria. */
const PREFIXO = 'soak-';
const IDADE_DE_SOBRA_EM_MS = 3_600_000;

/** Medição interrompida deixa o perfil para trás, e centenas deles enchem o disco: apaga os antigos. */
function apagarPerfisAntigos(): void {
  for (const nome of readdirSync(tmpdir())) {
    if (!nome.startsWith(PREFIXO)) continue;
    const pasta = join(tmpdir(), nome);
    try {
      if (Date.now() - statSync(pasta).mtimeMs < IDADE_DE_SOBRA_EM_MS) continue;
      rmSync(pasta, { recursive: true, force: true });
    } catch (erro) {
      console.warn(`Perfil temporário não apagado: ${pasta}`, erro);
    }
  }
}

export async function abrirNavegador(url: string, marcas: readonly string[] = [], port = PORTA) {
  apagarPerfisAntigos();
  const profile = mkdtempSync(join(tmpdir(), PREFIXO));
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
      ...marcas,
      ...['--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'],
    ],
    { stdio: 'ignore' },
  );
  const pagina = await ligar(port);
  await pagina.enviar('Page.navigate', { url });
  const fechar = () => {
    // O Chrome pode ainda estar gravando no perfil: tenta de novo em vez de cair.
    chrome.on('exit', () => {
      try {
        rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
      } catch (erro) {
        // Sobra uma pasta temporária; não vale derrubar a medição por isso.
        console.warn(`Perfil temporário não apagado: ${profile}`, erro);
      }
    });
    chrome.kill();
  };
  return { ...pagina, fechar };
}

/** Liga na página de um navegador que já está aberto com a porta de comando. */
export async function ligar(port = PORTA) {
  const encaixe = new WebSocket(await acharPagina(port));
  await new Promise((resolver, reject) => {
    encaixe.onopen = resolver;
    encaixe.onerror = reject;
  });
  let id = 0;
  const esperando = new Map<number, (resultado: Record<string, unknown>) => void>();
  const erros: string[] = [];
  encaixe.onmessage = ({ data: dados }) => {
    const reply = JSON.parse(String(dados)) as Reply;
    if (reply.id) esperando.get(reply.id)?.(reply.result ?? {});
    const detalhes = reply.params?.exceptionDetails;
    if (reply.method === 'Runtime.exceptionThrown') {
      erros.push(detalhes?.exception?.description ?? 'erro sem descrição');
    }
  };
  const enviar = (method: string, parametros: object = {}) =>
    new Promise<Record<string, unknown>>((resolver) => {
      esperando.set(++id, resolver);
      encaixe.send(JSON.stringify({ id, method, params: parametros }));
    });
  /** Roda uma expressão na página e devolve o valor. */
  const rodar = async (expression: string): Promise<unknown> => {
    const opcoes = { expression, awaitPromise: true, returnByValue: true };
    const reply = await enviar('Runtime.evaluate', opcoes);
    return (reply.result as { value?: unknown } | undefined)?.value;
  };
  await enviar('Runtime.enable');
  return { enviar, rodar, erros };
}
