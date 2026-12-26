// Tira da versão final (`dist/`) o modelo, o som e o ícone que o código não usa (F49).
// Nada sai de `public/`. Se faltar um arquivo usado, a montagem falha com o nome dele.
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { createServer, type Plugin } from 'vite';

const OUT = 'dist';
const MODELS_AND_SOUNDS = /^(models[\w-]*|audio)\//;
const PICTURES = /^(ui|icons|layouts)\//;
const WRITTEN_PATH = /\b(?:ui|icons)\/[\w/-]+\.(?:webp|svg|png)/g;
const BYTES_PER_MB = 1024 * 1024;

function listFiles(folder: string, inside = ''): string[] {
  return readdirSync(join(folder, inside), { withFileTypes: true }).flatMap((entry) => {
    const path = inside ? `${inside}/${entry.name}` : entry.name;
    return entry.isDirectory() ? listFiles(folder, path) : [path];
  });
}

const megabytes = (files: readonly string[]): string =>
  (files.reduce((sum, file) => sum + statSync(join(OUT, file)).size, 0) / BYTES_PER_MB).toFixed(1);

/** A lista sai do próprio jogo: a mesma função que a abertura usa. */
async function readUsed(): Promise<Set<string>> {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const module = await server.ssrLoadModule('/src/aplicacao/abertura/modelos-usados.ts');
    return new Set(module.usedFiles() as string[]);
  } finally {
    await server.close();
  }
}

/** Uma figura fica se o caminho ou o nome dela (sem o número do fim) está escrito no pacote. */
function isPictureUsed(file: string, code: string): boolean {
  const name = basename(file, extname(file));
  const family = name.replace(/\d+$/, '');
  if (code.includes(file)) return true;
  const quoted = ['"', "'", '`'].some((mark) => code.includes(`${mark}${name}${mark}`));
  return quoted || new RegExp(`[{,]${name}:`).test(code) || code.includes(`/${family}\${`);
}

export function packOnlyUsed(): Plugin {
  return {
    name: 'pacote-enxuto',
    apply: 'build',
    enforce: 'post',
    async closeBundle() {
      const files = listFiles(OUT);
      const code = files
        .filter((file) => /^(assets\/.*\.(js|css)|index\.html)$/.test(file))
        .map((file) => readFileSync(join(OUT, file), 'utf8'))
        .join('\n');
      const used = await readUsed();
      const missing = [...used, ...(code.match(WRITTEN_PATH) ?? [])].filter(
        (file) => !existsSync(join(OUT, file)),
      );
      if (missing.length > 0)
        throw new Error(`Falta no pacote um arquivo que o jogo usa:\n${missing.join('\n')}`);
      const extra = files.filter((file) => {
        if (MODELS_AND_SOUNDS.test(file)) return !used.has(file);
        return PICTURES.test(file) && !isPictureUsed(file, code);
      });
      const before = megabytes(files);
      for (const file of extra) rmSync(join(OUT, file));
      const kept = listFiles(OUT);
      console.log(`pacote: ${files.length} arquivos e ${before} MB antes`);
      console.log(`pacote: ${kept.length} arquivos e ${megabytes(kept)} MB depois`);
      const pictures = extra.filter((file) => PICTURES.test(file));
      if (pictures.length > 0) console.log(`figuras sem uso: ${pictures.join(', ')}`);
    },
  };
}
