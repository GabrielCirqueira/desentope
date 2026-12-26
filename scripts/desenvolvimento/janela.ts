// Sobe o servidor de desenvolvimento e abre o jogo numa janela do Electron.
// Fechou a janela, o servidor fecha junto. Uso: npm run dev:janela
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = 5280;
const GAME_URL = `http://localhost:${PORT}/`;
const WAIT_ATTEMPTS = 100;
const WAIT_MS = 200;
const root = new URL('../..', import.meta.url).pathname;

const isWsl = (): boolean =>
  process.platform === 'linux' && /microsoft/i.test(readFileSync('/proc/version', 'utf8'));

async function serverIsUp(): Promise<boolean> {
  return fetch(GAME_URL).then(
    () => true,
    () => false,
  );
}

async function startServer(): Promise<ChildProcess | null> {
  if (await serverIsUp()) return null;
  const server = spawn('npm', ['run', 'dev'], { cwd: root, stdio: 'inherit' });
  for (let i = 0; i < WAIT_ATTEMPTS && !(await serverIsUp()); i++) await sleep(WAIT_MS);
  return server;
}

function run(command: string, args: string[]): string {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  return result.stdout.trim();
}

/** No WSL a janela abre no Windows, para usar a placa de vídeo de verdade. */
function openOnWindows(): Promise<void> {
  const local = run('cmd.exe', ['/c', 'echo %LOCALAPPDATA%']).split('\n').pop()?.trim() ?? '';
  const folder = `${local}\\bueiro-dev`;
  const version = JSON.parse(readFileSync(`${root}package.json`, 'utf8')).devDependencies.electron;
  const script = run('wslpath', ['-w', `${root}desktop/main.cjs`]);
  const powershell = `
    $ErrorActionPreference = 'Stop'
    $exe = '${folder}\\node_modules\\electron\\dist\\electron.exe'
    if (-not (Test-Path $exe)) {
      Write-Host 'Instalando o Electron no Windows (só na primeira vez)...'
      New-Item -ItemType Directory -Force '${folder}' | Out-Null
      Set-Location '${folder}'
      if (-not (Test-Path package.json)) { npm init -y | Out-Null }
      npm install electron@'${version}' | Out-Null
      # Alguns ambientes pulam o download do programa: o instalador do pacote faz de novo.
      if (-not (Test-Path $exe)) {
        Remove-Item Env:ELECTRON_SKIP_BINARY_DOWNLOAD -ErrorAction SilentlyContinue
        node node_modules\\electron\\install.js
      }
    }
    Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
    Start-Process -Wait -FilePath $exe -ArgumentList '${script}'`;
  return wait(
    spawn('powershell.exe', ['-NoProfile', '-Command', powershell], { stdio: 'inherit' }),
  );
}

function openNative(): Promise<void> {
  const bin = `${root}node_modules/.bin/electron`;
  if (!existsSync(bin)) throw new Error('Electron não instalado. Rode make setup.');
  return wait(spawn(bin, [`${root}desktop/main.cjs`], { stdio: 'inherit' }));
}

function wait(child: ChildProcess): Promise<void> {
  return new Promise((resolve) => child.on('exit', () => resolve()));
}

const server = await startServer();
try {
  await (isWsl() ? openOnWindows() : openNative());
} finally {
  server?.kill();
}
