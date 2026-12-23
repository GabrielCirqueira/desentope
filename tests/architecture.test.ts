import { readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { describe, expect, it } from 'vitest';

// Mesma tabela do CLAUDE.md: quem cada pasta de src/ pode importar, além dela mesma.
const ALLOWED: Record<string, readonly string[]> = {
  config: [],
  locales: [],
  sim: ['config'],
  render: ['sim', 'config'],
  ui: ['sim', 'config', 'locales'],
  audio: ['sim', 'config'],
  input: ['sim'],
  platform: ['sim'],
  app: ['config', 'locales', 'sim', 'render', 'ui', 'audio', 'input', 'platform'],
};
const THREE_FOLDERS = new Set(['render', 'app']);
const IMPORT_PATTERN = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g;
const COMMENT_PATTERN = /\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm;

function extractImports(source: string): string[] {
  const code = source.replace(COMMENT_PATTERN, '');
  return [...code.matchAll(IMPORT_PATTERN)].map((match) => match[1] ?? '');
}

function checkImport(file: string, folder: string, specifier: string): string | null {
  if (specifier === 'three' || specifier.startsWith('three/')) {
    return THREE_FOLDERS.has(folder) ? null : `${file}: ${folder}/ não pode usar Three.js`;
  }
  if (!specifier.startsWith('.')) return null;
  const [root, target = ''] = posix.join(posix.dirname(file), specifier).split('/');
  if (root === 'src' && (target === folder || ALLOWED[folder]?.includes(target))) return null;
  return `${file}: ${folder}/ não pode importar ${specifier}`;
}

/** `file` é o caminho a partir da raiz, como `src/sim/step.ts`. */
function checkSource(file: string, source: string): string[] {
  const folder = file.split('/')[1] ?? '';
  if (!(folder in ALLOWED)) return [`${file}: pasta fora da tabela de importações`];
  return extractImports(source)
    .map((specifier) => checkImport(file, folder, specifier))
    .filter((problem) => problem !== null);
}

function sourceFiles(): string[] {
  return readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((path) => path.endsWith('.ts'))
    .map((path) => posix.join('src', path.replaceAll('\\', '/')));
}

describe('regra de importação entre pastas', () => {
  it('o código de src/ respeita a tabela', () => {
    const problems = sourceFiles().flatMap((file) =>
      checkSource(file, readFileSync(join(file), 'utf8')),
    );
    expect(problems).toEqual([]);
  });

  it.each([
    ['src/sim/a.ts', "import { x } from '../render/scene';"],
    ['src/sim/a.ts', "import { x } from '../app';"],
    ['src/sim/a.ts', "export { x } from '../app/game';"],
    ['src/sim/a.ts', "const x = await import('../ui/hud');"],
    ['src/sim/a.ts', "import '../ui/styles/base.css';"],
    ['src/sim/a.ts', "import { Vector3 } from 'three';"],
    ['src/sim/deep/a.ts', "import { x } from '../../input/bindings';"],
    ['src/config/a.ts', "import type { State } from '../sim/state';"],
    ['src/render/a.ts', "import { t } from '../locales';"],
    ['src/input/a.ts', "import { x } from '../config/world';"],
    ['src/platform/a.ts', "import {\n  x,\n} from '../config/build';"],
    ['src/sim/a.ts', "import { x } from '../../tests/bot/bot';"],
    ['src/novo/a.ts', 'export const x = 1;'],
  ])('reprova %s com %j', (file, source) => {
    expect(checkSource(file, source)).toHaveLength(1);
  });

  it.each([
    ['src/sim/a.ts', "import { x } from '../config/layers';\nimport { y } from './state';"],
    ['src/ui/a.ts', "import { t } from '../locales';"],
    ['src/app/a.ts', "import { x } from '../render/scene';\nimport 'three';"],
    ['src/render/a.ts', "import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';"],
    ['src/sim/a.ts', "// import { x } from '../app';\n/* import '../ui'; */"],
  ])('aceita %s com %j', (file, source) => {
    expect(checkSource(file, source)).toEqual([]);
  });
});
