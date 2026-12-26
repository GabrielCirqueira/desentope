// No WSL não há placa de vídeo para o Chrome: o servidor fica aqui, e o roteiro que abre a página
// roda no Node e no Chrome do Windows, que usam a placa.
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { PORTA_DO_JOGO } from './porta.ts';

const ENDERECO_DO_SERVIDOR = `http://localhost:${PORTA_DO_JOGO}/`;
const CHROME_DO_WINDOWS = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

export const noWsl = process.platform === 'linux' && existsSync('/mnt/c/Windows');

const answers = (): Promise<boolean> =>
  fetch(ENDERECO_DO_SERVIDOR).then(
    (reply) => reply.ok,
    () => false,
  );

/** Usa o jogo que já está no ar ou sobe um, que quem chamou fecha no fim. */
export async function comecarServidor(): Promise<ChildProcess | null> {
  if (process.platform === 'win32' || (await answers())) return null;
  const vite = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', '--port', String(PORTA_DO_JOGO)],
    {
      stdio: 'ignore',
    },
  );
  for (let i = 0; i < 100 && !(await answers()); i++) await sleep(200);
  return vite;
}

const quoted = (texto: string): string => `'${texto.replaceAll("'", "''")}'`;

/** O mesmo comando, no Node do Windows, dentro da pasta do projeto vista de lá. */
export function rodarNoWindows(
  script: string,
  argument: string,
  passou: readonly string[] = [],
): number {
  const pasta = spawnSync('wslpath', ['-w', process.cwd()]).stdout.toString().trim();
  const extra = passou.filter((nome) => process.env[nome] !== undefined);
  const command = [
    `$env:CHROME=${quoted(CHROME_DO_WINDOWS)}`,
    "$env:ANGLE='d3d11'",
    ...extra.map((nome) => `$env:${nome}=${quoted(process.env[nome] ?? '')}`),
    `cd ${quoted(pasta)}`,
    `node ${script} ${quoted(argument)}`,
    'exit $LASTEXITCODE',
  ].join('; ');
  const opcoes = { stdio: 'inherit', cwd: '/mnt/c' } as const;
  return spawnSync('powershell.exe', ['-NoProfile', '-c', command], opcoes).status ?? 1;
}
