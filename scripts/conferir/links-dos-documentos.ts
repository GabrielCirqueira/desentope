// Todo link de um documento para outro arquivo do projeto tem de existir. Roda no `npm run check`.
// Uso: node scripts/conferir/links-dos-documentos.ts
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// Os pacotes recebidos em `art/` trazem documentos escritos para outra pasta.
const ONDE = ['*.md', ':!art/design', ':!art/prototip*'];
const TRECHO_DE_CODIGO = /```[\s\S]*?```|`[^`\n]*`/g;
const LINK = /\]\(<?([^)\s>]+)/g;
const FORA_DO_PROJETO = /^(https?:|mailto:|#)/;

function documentos(): string[] {
  const { stdout } = spawnSync('git', ['ls-files', '-co', '--exclude-standard', '--', ...ONDE], {
    encoding: 'utf8',
  });
  return stdout.split('\n').filter((caminho) => caminho !== '' && existsSync(caminho));
}

function linksQuebrados(documento: string): string[] {
  const texto = readFileSync(documento, 'utf8').replace(TRECHO_DE_CODIGO, '');
  return [...texto.matchAll(LINK)]
    .map((achado) => achado[1] ?? '')
    .filter((link) => !FORA_DO_PROJETO.test(link))
    .filter((link) => !existsSync(join(dirname(documento), decodeURI(link.split('#')[0] ?? ''))));
}

const quebrados = documentos().flatMap((documento) =>
  linksQuebrados(documento).map((link) => `${documento}: ${link}`),
);
if (quebrados.length > 0) {
  console.error(`Links quebrados (${quebrados.length}):\n${quebrados.join('\n')}`);
  process.exitCode = 1;
}
