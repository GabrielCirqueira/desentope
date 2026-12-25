// No WSL não há placa de vídeo para o Chrome: o servidor fica aqui, e o roteiro que abre a página
// roda no Node e no Chrome do Windows, que usam a placa.
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { GAME_PORT } from './porta.ts';

const SERVER = `http://localhost:${GAME_PORT}/`;
const WINDOWS_CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

export const onWsl = process.platform === 'linux' && existsSync('/mnt/c/Windows');

const answers = (): Promise<boolean> =>
  fetch(SERVER).then(
    (reply) => reply.ok,
    () => false,
  );

/** Usa o jogo que já está no ar ou sobe um, que quem chamou fecha no fim. */
export async function startServer(): Promise<ChildProcess | null> {
  if (process.platform === 'win32' || (await answers())) return null;
  const vite = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', '--port', String(GAME_PORT)],
    {
      stdio: 'ignore',
    },
  );
  for (let i = 0; i < 100 && !(await answers()); i++) await sleep(200);
  return vite;
}

const quoted = (text: string): string => `'${text.replaceAll("'", "''")}'`;

/** O mesmo comando, no Node do Windows, dentro da pasta do projeto vista de lá. */
export function runOnWindows(
  script: string,
  argument: string,
  passed: readonly string[] = [],
): number {
  const folder = spawnSync('wslpath', ['-w', process.cwd()]).stdout.toString().trim();
  const extra = passed.filter((name) => process.env[name] !== undefined);
  const command = [
    `$env:CHROME=${quoted(WINDOWS_CHROME)}`,
    "$env:ANGLE='d3d11'",
    ...extra.map((name) => `$env:${name}=${quoted(process.env[name] ?? '')}`),
    `cd ${quoted(folder)}`,
    `node ${script} ${quoted(argument)}`,
    'exit $LASTEXITCODE',
  ].join('; ');
  const options = { stdio: 'inherit', cwd: '/mnt/c' } as const;
  return spawnSync('powershell.exe', ['-NoProfile', '-c', command], options).status ?? 1;
}
