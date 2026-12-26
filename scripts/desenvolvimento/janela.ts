// Sobe o servidor de desenvolvimento e abre o jogo numa janela do Electron.
// Fechou a janela, o servidor fecha junto. Uso: npm run dev:janela
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const PORTA = 5280;
const URL_DO_JOGO = `http://localhost:${PORTA}/`;
const TENTATIVAS_DA_ESPERA = 100;
const ESPERA_EM_MS = 200;
const raiz = new URL('../..', import.meta.url).pathname;

const ehWsl = (): boolean =>
  process.platform === 'linux' && /microsoft/i.test(readFileSync('/proc/version', 'utf8'));

async function servidorEstaDePe(): Promise<boolean> {
  return fetch(URL_DO_JOGO).then(
    () => true,
    () => false,
  );
}

async function comecarServidor(): Promise<ChildProcess | null> {
  if (await servidorEstaDePe()) return null;
  const servidor = spawn('npm', ['run', 'dev'], { cwd: raiz, stdio: 'inherit' });
  for (let i = 0; i < TENTATIVAS_DA_ESPERA && !(await servidorEstaDePe()); i++)
    await sleep(ESPERA_EM_MS);
  return servidor;
}

function rodar(command: string, args: string[]): string {
  const resultado = spawnSync(command, args, { encoding: 'utf8' });
  return resultado.stdout.trim();
}

/** No WSL a janela abre no Windows, para usar a placa de vídeo de verdade. */
function abrirNoWindows(): Promise<void> {
  const local = rodar('cmd.exe', ['/c', 'echo %LOCALAPPDATA%']).split('\n').pop()?.trim() ?? '';
  const pasta = `${local}\\bueiro-dev`;
  const versao = JSON.parse(readFileSync(`${raiz}package.json`, 'utf8')).devDependencies.electron;
  const script = rodar('wslpath', ['-w', `${raiz}desktop/main.cjs`]);
  const powershell = `
    $ErrorActionPreference = 'Stop'
    $exe = '${pasta}\\node_modules\\electron\\dist\\electron.exe'
    if (-not (Test-Path $exe)) {
      Write-Host 'Instalando o Electron no Windows (só na primeira vez)...'
      New-Item -ItemType Directory -Force '${pasta}' | Out-Null
      Set-Location '${pasta}'
      if (-not (Test-Path package.json)) { npm init -y | Out-Null }
      npm install electron@'${versao}' | Out-Null
      # Alguns ambientes pulam o download do programa: o instalador do pacote faz de novo.
      if (-not (Test-Path $exe)) {
        Remove-Item Env:ELECTRON_SKIP_BINARY_DOWNLOAD -ErrorAction SilentlyContinue
        node node_modules\\electron\\install.js
      }
    }
    Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
    Start-Process -Wait -FilePath $exe -ArgumentList '${script}'`;
  return esperar(
    spawn('powershell.exe', ['-NoProfile', '-Command', powershell], { stdio: 'inherit' }),
  );
}

function abrirNativo(): Promise<void> {
  const cuba = `${raiz}node_modules/.bin/electron`;
  if (!existsSync(cuba)) throw new Error('Electron não instalado. Rode make setup.');
  return esperar(spawn(cuba, [`${raiz}desktop/main.cjs`], { stdio: 'inherit' }));
}

function esperar(filho: ChildProcess): Promise<void> {
  return new Promise((resolver) => filho.on('exit', () => resolver()));
}

const servidor = await comecarServidor();
try {
  await (ehWsl() ? abrirNoWindows() : abrirNativo());
} finally {
  servidor?.kill();
}
