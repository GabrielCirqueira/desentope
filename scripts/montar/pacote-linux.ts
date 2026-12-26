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

const NAME = 'simulador-de-gari';
const ELECTRON = 'node_modules/electron/dist';
const OUT = 'dist-linux';
const FOLDER = join(OUT, NAME);
const APP = join(FOLDER, 'resources/app');
const BYTES_PER_MB = 1024 * 1024;

const README = `Simulador de Gari ${game.version}
1. Descompacte a pasta inteira onde quiser. Não precisa instalar nada.
2. Abra o arquivo "${NAME}" (duplo clique, ou ./${NAME} no terminal).
3. A partida fica em ~/.config/${NAME} e continua lá se você trocar a pasta do jogo.
4. Se não abrir e o terminal falar em "sandbox", rode: sudo chown root chrome-sandbox && sudo chmod 4755 chrome-sandbox
`;

function run(command: string, args: readonly string[]): void {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Falhou: ${command} ${args.join(' ')}`);
}

if (!existsSync(join(ELECTRON, 'electron'))) run('node', ['node_modules/electron/install.js']);
if (!existsSync('dist/index.html')) throw new Error('Rode npm run build antes');
// Só a montagem anterior deste mesmo roteiro.
rmSync(FOLDER, { recursive: true, force: true });
cpSync(ELECTRON, FOLDER, { recursive: true, verbatimSymlinks: true });
renameSync(join(FOLDER, 'electron'), join(FOLDER, NAME));
cpSync('dist', join(APP, 'dist'), { recursive: true });
cpSync('desktop', join(APP, 'desktop'), { recursive: true });
const about = { name: NAME, version: game.version, main: 'desktop/main.cjs' };
writeFileSync(join(APP, 'package.json'), JSON.stringify(about));
copyFileSync('desktop/icons/icon.png', join(FOLDER, `${NAME}.png`));
writeFileSync(join(FOLDER, 'LEIA.txt'), README);

const file = join(OUT, `${NAME}-linux.tar.gz`);
run('tar', ['-czf', file, '-C', OUT, NAME]);
console.log(`${file}: ${(statSync(file).size / BYTES_PER_MB).toFixed(0)} MB`);
