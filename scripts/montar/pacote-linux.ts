// Monta o jogo para instalar no Linux com o Electron que o projeto já usa (F50, decisão D3).
// Uso: make pacote-linux
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import game from '../../package.json' with { type: 'json' };

const NOME = 'simulador-de-gari';
const ELECTRON = 'node_modules/electron/dist';
const PARA_FORA = 'dist-linux';
const PASTA = join(PARA_FORA, NOME);
const APP = join(PASTA, 'resources/app');
const BYTES_POR_MB = 1024 * 1024;

const README = `Simulador de Gari ${game.version}
1. Descompacte a pasta inteira onde quiser. Não precisa instalar nada.
2. Abra o arquivo "${NOME}" (duplo clique, ou ./${NOME} no terminal).
3. A partida fica em ~/.config/${NOME} e continua lá se você trocar a pasta do jogo.
4. Se não abrir e o terminal falar em "sandbox", rode: sudo chown root chrome-sandbox && sudo chmod 4755 chrome-sandbox
`;

function rodar(command: string, args: readonly string[]): void {
  const resultado = spawnSync(command, args, { stdio: 'inherit' });
  if (resultado.status !== 0) throw new Error(`Falhou: ${command} ${args.join(' ')}`);
}

if (!existsSync(join(ELECTRON, 'electron'))) rodar('node', ['node_modules/electron/install.js']);
if (!existsSync('dist/index.html')) throw new Error('Rode npm run build antes');
// Só a montagem anterior deste mesmo roteiro.
rmSync(PASTA, { recursive: true, force: true });
cpSync(ELECTRON, PASTA, { recursive: true, verbatimSymlinks: true });
renameSync(join(PASTA, 'electron'), join(PASTA, NOME));
cpSync('dist', join(APP, 'dist'), { recursive: true });
cpSync('desktop', join(APP, 'desktop'), { recursive: true });
const sobre = { name: NOME, version: game.version, main: 'desktop/main.cjs' };
writeFileSync(join(APP, 'package.json'), JSON.stringify(sobre));
copyFileSync('desktop/icons/icon.png', join(PASTA, `${NOME}.png`));
writeFileSync(join(PASTA, 'LEIA.txt'), README);

const arquivo = join(PARA_FORA, `${NOME}-linux.tar.gz`);
rodar('tar', ['-czf', arquivo, '-C', PARA_FORA, NOME]);
console.log(`${arquivo}: ${(statSync(arquivo).size / BYTES_POR_MB).toFixed(0)} MB`);
