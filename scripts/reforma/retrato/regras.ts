// O retrato das regras: prova que a reforma não mudou o jogo.
//   npm run retrato                 joga tudo de novo e compara com o guardado
//   npm run retrato -- --gravar     guarda (uma vez só, antes da reforma)
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { createServer, type ViteDevServer } from 'vite';

const GUARDADO = 'docs/reforma/retrato/regras.json';
const ESTE = 'scripts/reforma/retrato/regras.ts';
const PARTIDAS = '/scripts/reforma/retrato/partidas.ts';
const ROTEIRO_DOS_SONS = '/scripts/conferir/sons-dos-eventos.ts';
const TABELA_DE_SONS = '/src/configuracao/som/sons.ts';
const MARCA = '@@retrato@@';
const PASTAS_DO_PACOTE = ['dist/models', 'dist/audio', 'dist/icons'];
/** Deixa folga para quem está usando o computador. */
const AO_MESMO_TEMPO = Math.max(1, availableParallelism() - 4);

type Retrato = Record<string, string[]>;

async function comServidor<T>(usar: (servidor: ViteDevServer) => Promise<T>): Promise<T> {
  const servidor = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
  });
  try {
    return await usar(servidor);
  } finally {
    await servidor.close();
  }
}

/** Só os arquivos de som de cada caso: o nome do acontecimento vai mudar de língua. */
async function ouvirSons(servidor: ViteDevServer): Promise<string[]> {
  const escrito: string[] = [];
  const { log: registro } = console;
  const { exit: sair } = process;
  console.log = (linha: string) => escrito.push(linha);
  process.exit = (() => undefined) as unknown as typeof process.exit;
  try {
    await servidor.ssrLoadModule(ROTEIRO_DOS_SONS);
  } finally {
    console.log = registro;
    process.exit = sair;
  }
  const { SONS } = (await servidor.ssrLoadModule(TABELA_DE_SONS)) as {
    SONS: Record<string, { arquivos: readonly string[] }>;
  };
  const casos = escrito.filter((linha) => /^(ok|ERRO) /.test(linha));
  return casos.map((linha) => {
    const nomes = linha.slice(linha.indexOf(': ') + 2).split(', ');
    return nomes.flatMap((nome) => SONS[nome]?.arquivos ?? []).join(' ');
  });
}

/** Num processo à parte: faz um trabalho e escreve o resultado. */
async function trabalhar(nome: string): Promise<void> {
  const linhas = await comServidor(async (servidor) => {
    if (nome === 'sons') return ouvirSons(servidor);
    const { PARTIDAS: partidas } = (await servidor.ssrLoadModule(PARTIDAS)) as {
      PARTIDAS: Record<string, () => string[]>;
    };
    const partida = partidas[nome];
    if (!partida) throw new Error(`Não conheço o trabalho ${nome}`);
    return partida();
  });
  process.stdout.write(`${MARCA}${JSON.stringify(linhas)}\n`);
}

function rodar(comando: string, argumentos: readonly string[]): Promise<string> {
  return new Promise((pronto, falhou) => {
    const filho = spawn(comando, argumentos, { stdio: ['ignore', 'pipe', 'pipe'] });
    let saida = '';
    let erros = '';
    filho.stdout.on('data', (pedaco) => {
      saida += pedaco;
    });
    filho.stderr.on('data', (pedaco) => {
      erros += pedaco;
    });
    filho.on('close', (codigo) => {
      if (codigo === 0) pronto(saida);
      else falhou(new Error(`${argumentos.join(' ')} falhou:\n${saida.slice(-800)}${erros}`));
    });
  });
}

/** A lista do que vai para o jogo final, depois do pacote enxuto. */
async function listarPacote(): Promise<string[]> {
  await rodar(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--logLevel', 'error']);
  return PASTAS_DO_PACOTE.flatMap((pasta) =>
    existsSync(pasta)
      ? readdirSync(pasta, { recursive: true, withFileTypes: true })
          .filter((item) => item.isFile())
          .map((item) => `${item.parentPath}/${item.name}`)
      : [],
  ).sort();
}

async function fazer(nome: string): Promise<string[]> {
  if (nome === 'pacote') return listarPacote();
  const saida = await rodar(process.execPath, [ESTE, '--trabalho', nome]);
  return JSON.parse(saida.slice(saida.lastIndexOf(MARCA) + MARCA.length)) as string[];
}

async function tirarRetrato(): Promise<Retrato> {
  const nomes = await comServidor(async (servidor) =>
    Object.keys((await servidor.ssrLoadModule(PARTIDAS)).PARTIDAS as object),
  );
  const todos = [...nomes, 'sons', 'pacote'];
  const fila = [...todos];
  const prontos: Retrato = {};
  const atender = async (): Promise<void> => {
    for (let nome = fila.shift(); nome; nome = fila.shift()) prontos[nome] = await fazer(nome);
  };
  await Promise.all(Array.from({ length: AO_MESMO_TEMPO }, atender));
  return Object.fromEntries(todos.map((nome) => [nome, prontos[nome] ?? []]));
}

/** A primeira linha diferente de cada trabalho. */
function comparar(antes: Retrato, agora: Retrato): string[] {
  const nomes = [...new Set([...Object.keys(antes), ...Object.keys(agora)])];
  return nomes.flatMap((nome) => {
    const [velho, novo] = [antes[nome] ?? [], agora[nome] ?? []];
    const total = Math.max(velho.length, novo.length);
    for (let i = 0; i < total; i++) {
      if (velho[i] !== novo[i])
        return [
          `${nome}, linha ${i + 1}: era "${velho[i] ?? 'nada'}", agora "${novo[i] ?? 'nada'}"`,
        ];
    }
    return [];
  });
}

async function principal(): Promise<number> {
  const comeco = performance.now();
  const gravar = process.argv.includes('--gravar');
  if (gravar && existsSync(GUARDADO)) {
    console.error(`${GUARDADO} já existe. O retrato se grava uma vez só, antes da reforma.`);
    return 1;
  }
  const agora = await tirarRetrato();
  const segundos = Math.round((performance.now() - comeco) / 1000);
  if (gravar) {
    writeFileSync(GUARDADO, `${JSON.stringify(agora, null, 1)}\n`);
    console.warn(`Retrato guardado em ${segundos} s.`);
    return 0;
  }
  const diferencas = comparar(JSON.parse(readFileSync(GUARDADO, 'utf8')) as Retrato, agora);
  if (diferencas.length > 0) {
    console.error(`O jogo mudou (${diferencas.length}):\n- ${diferencas.join('\n- ')}`);
    return 1;
  }
  console.warn(
    `Retrato das regras igual: ${Object.keys(agora).length} trabalhos em ${segundos} s.`,
  );
  return 0;
}

const pedido = process.argv.indexOf('--trabalho');
if (pedido > 0) await trabalhar(process.argv[pedido + 1] ?? '');
else process.exitCode = await principal();
