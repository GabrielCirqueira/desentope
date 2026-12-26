// Tira da versão final (`dist/`) o modelo, o som e o ícone que o código não usa.
// Nada sai de `public/`. Se faltar um arquivo usado, a montagem falha com o nome dele.
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { createServer, type Plugin } from 'vite';

const PARA_FORA = 'dist';
const MODELOS_E_SONS = /^(models[\w-]*|audio)\//;
const IMAGENS = /^(ui|icons|layouts)\//;
const CAMINHO_ESCRITO = /\b(?:ui|icons)\/[\w/-]+\.(?:webp|svg|png)/g;
/** Desenhos que nenhum código pede, mas que o pacote sempre levou. */
const SEMPRE = new Set(['icons/3d/shops/bar.webp', 'icons/3d/upgrades/reach.webp']);
/** O montador às vezes grava uma lista de nomes num texto só: `"bucket.can.jug".split(".")`. */
const LISTA_GRUDADA = /(["'`])([\w.-]+)\1\.split\((["'`])\.\3\)/g;
const BYTES_POR_MB = 1024 * 1024;

function listarArquivos(pasta: string, dentro = ''): string[] {
  return readdirSync(join(pasta, dentro), { withFileTypes: true }).flatMap((entrada) => {
    const caminho = dentro ? `${dentro}/${entrada.name}` : entrada.name;
    return entrada.isDirectory() ? listarArquivos(pasta, caminho) : [caminho];
  });
}

const megabytes = (arquivos: readonly string[]): string =>
  (
    arquivos.reduce((soma, arquivo) => soma + statSync(join(PARA_FORA, arquivo)).size, 0) /
    BYTES_POR_MB
  ).toFixed(1);

/** A lista sai do próprio jogo: a mesma função que a abertura usa. */
async function lerUsado(): Promise<Set<string>> {
  const servidor = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const module = await servidor.ssrLoadModule('/src/aplicacao/abertura/modelos-usados.ts');
    return new Set(module.arquivosUsados() as string[]);
  } finally {
    await servidor.close();
  }
}

/** Uma figura fica se o caminho ou o nome dela (sem o número do fim) está escrito no pacote. */
function ehImagemUsada(arquivo: string, codigo: string): boolean {
  const nome = basename(arquivo, extname(arquivo));
  const family = nome.replace(/\d+$/, '');
  if (SEMPRE.has(arquivo) || codigo.includes(arquivo)) return true;
  const quoted = ['"', "'", '`'].some((marca) => codigo.includes(`${marca}${nome}${marca}`));
  return quoted || new RegExp(`[{,]${nome}:`).test(codigo) || codigo.includes(`/${family}\${`);
}

export function empacotarUsadoSo(): Plugin {
  return {
    name: 'pacote-enxuto',
    apply: 'build',
    enforce: 'post',
    async closeBundle() {
      const arquivos = listarArquivos(PARA_FORA);
      const codigo = arquivos
        .filter((arquivo) => /^(assets\/.*\.(js|css)|index\.html)$/.test(arquivo))
        .map((arquivo) => readFileSync(join(PARA_FORA, arquivo), 'utf8'))
        .join('\n')
        .replace(LISTA_GRUDADA, (_, _marca, nomes: string) => JSON.stringify(nomes.split('.')));
      const usado = await lerUsado();
      const faltando = [...usado, ...(codigo.match(CAMINHO_ESCRITO) ?? [])].filter(
        (arquivo) => !existsSync(join(PARA_FORA, arquivo)),
      );
      if (faltando.length > 0)
        throw new Error(`Falta no pacote um arquivo que o jogo usa:\n${faltando.join('\n')}`);
      const extra = arquivos.filter((arquivo) => {
        if (MODELOS_E_SONS.test(arquivo)) return !usado.has(arquivo);
        return IMAGENS.test(arquivo) && !ehImagemUsada(arquivo, codigo);
      });
      const antes = megabytes(arquivos);
      for (const arquivo of extra) rmSync(join(PARA_FORA, arquivo));
      const mantido = listarArquivos(PARA_FORA);
      console.log(`pacote: ${arquivos.length} arquivos e ${antes} MB antes`);
      console.log(`pacote: ${mantido.length} arquivos e ${megabytes(mantido)} MB depois`);
      const imagens = extra.filter((arquivo) => IMAGENS.test(arquivo));
      if (imagens.length > 0) console.log(`figuras sem uso: ${imagens.join(', ')}`);
    },
  };
}
