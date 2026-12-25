// `node scripts/prova.ts F05` roda `scripts/provas/F05.ts` no Chrome sem janela e grava as fotos em
// `docs/progresso/provas/F05/`. No WSL, passa o trabalho ao Chrome do Windows, que usa a placa.
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirPalco, type Palco } from './palco.ts';

const SERVER = 'http://localhost:5280/';
const WINDOWS_CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const item = process.argv[2] ?? '';

const answers = (): Promise<boolean> =>
  fetch(SERVER).then(
    (reply) => reply.ok,
    () => false,
  );

/** Usa o jogo que já está no ar ou sobe um, que é fechado no fim. */
async function startServer(): Promise<ChildProcess | null> {
  if (await answers()) return null;
  const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', '5280'], {
    stdio: 'ignore',
  });
  for (let i = 0; i < 100 && !(await answers()); i++) await sleep(200);
  return vite;
}

/** O mesmo comando, no Node do Windows, dentro da pasta do projeto vista de lá. */
function runOnWindows(): number {
  const folder = spawnSync('wslpath', ['-w', process.cwd()]).stdout.toString().trim();
  const command = [
    `$env:CHROME='${WINDOWS_CHROME}'`,
    "$env:ANGLE='d3d11'",
    `cd '${folder}'`,
    `node scripts/prova.ts ${item}`,
    'exit $LASTEXITCODE',
  ].join('; ');
  return (
    spawnSync('powershell.exe', ['-NoProfile', '-c', command], { stdio: 'inherit', cwd: '/mnt/c' })
      .status ?? 1
  );
}

async function runHere(): Promise<number> {
  const script = (await import(`./provas/${item}.ts`)) as {
    default: (palco: Palco) => Promise<void>;
    consulta?: string;
  };
  // `F01b` e outros com letra são ensaios: as fotos ficam fora da prova.
  const pasta = /\d$/.test(item) ? `docs/progresso/provas/${item}` : `art/ensaios/${item}`;
  const palco = await abrirPalco(pasta, script.consulta);
  try {
    await script.default(palco);
  } catch (error) {
    console.error(error);
    return 1;
  } finally {
    palco.fechar();
  }
  for (const error of palco.erros) console.error('erro na página:', error);
  return palco.erros.length === 0 ? 0 : 1;
}

if (!/^F\d+[a-z]?$/.test(item) || !existsSync(`scripts/provas/${item}.ts`)) {
  console.error('Uso: node scripts/prova.ts F05 (com scripts/provas/F05.ts)');
  process.exit(2);
}
const onWsl = process.platform === 'linux' && existsSync('/mnt/c/Windows');
const server = process.platform === 'win32' ? null : await startServer();
const code = onWsl ? runOnWindows() : await runHere();
server?.kill();
process.exit(code);
