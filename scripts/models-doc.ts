// Gera docs/modelos-3d.md: o que existe em public/models e public/models-light, o que o registro
// conhece, o que o jogo carrega e o que de fato usa. Uso: npx vite-node scripts/models-doc.ts
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FLOOR_MODELS } from '../src/config/floor-tools';
import { LAYERS } from '../src/config/layers';
import { MODELS } from '../src/config/models';
import {
  getDetailedTargetModels,
  getLayerModels,
  getPlazaModels,
  getRareModels,
  getTargetModels,
  getToolModels,
} from '../src/render/layer-assets';

const ROOT = 'public';
const DIRS = ['models', 'models-light'] as const;

/** Os arquivos de uma pasta, como `pasta/nome`. */
function files(dir: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const folder of readdirSync(join(ROOT, dir))) {
    for (const file of readdirSync(join(ROOT, dir, folder))) {
      if (file.endsWith('.glb'))
        out.set(`${folder}/${file.slice(0, -4)}`, statSync(join(ROOT, dir, folder, file)).size);
    }
  }
  return out;
}

const normal = files(DIRS[0]);
const light = files(DIRS[1]);
const registry = new Map(MODELS.map((entry) => [entry.path.replace(/\.glb$/, ''), entry]));

const loadedNormal = new Set<string>([
  ...getLayerModels(LAYERS.length),
  ...getToolModels(),
  ...getRareModels(),
  ...getPlazaModels(),
  ...getTargetModels(),
  ...Object.values(FLOOR_MODELS).map((entry) => entry.model),
  'scoreboard',
  'fountain',
]);
const loadedLight = new Set<string>([...getDetailedTargetModels(), ...getPlazaModels()]);
const plaza = new Set<string>(getPlazaModels());
const detailed = new Set<string>(getDetailedTargetModels());
/** Alvos desenhados na versão do nível (sujeira, ralo): a normal é usada. */
const targets = new Set<string>(getTargetModels());

// Busca de texto: o nome entre aspas em src/ fora do registro e dos mapas gerados.
const sources: string[] = [];
function walk(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (/\.(ts|json)$/.test(entry.name) && !path.endsWith('config/models.ts'))
      sources.push(readFileSync(path, 'utf8'));
  }
}
walk('src');
const haystack = sources.join('\n');
const mentioned = (name: string): boolean =>
  haystack.includes(`'${name}'`) || haystack.includes(`"${name}"`);

interface Row {
  path: string;
  name: string;
  group: string;
  hasNormal: boolean;
  hasLight: boolean;
  registered: boolean;
  loadedN: boolean;
  loadedL: boolean;
  text: boolean;
  role: string;
  verdict: string;
}

function roleOf(name: string): string {
  if (plaza.has(name)) return 'mapa da praça: desenhado com a versão leve';
  if (detailed.has(name)) return 'alvo: leve de longe, normal de perto';
  if (loadedNormal.has(name)) return 'só a versão do nível (normal)';
  return '—';
}

const all = new Set([...normal.keys(), ...light.keys(), ...registry.keys()]);
const rows: Row[] = [...all].sort().map((path) => {
  const entry = registry.get(path);
  const name = entry?.name ?? path.split('/')[1] ?? path;
  const row: Row = {
    path,
    name,
    group: entry?.group ?? '?',
    hasNormal: normal.has(path),
    hasLight: light.has(path),
    registered: entry !== undefined,
    loadedN: loadedNormal.has(name),
    loadedL: loadedLight.has(name),
    text: mentioned(name),
    role: roleOf(name),
    verdict: '',
  };
  const problems: string[] = [];
  if (!row.hasNormal || !row.hasLight) problems.push('falta uma das versões');
  if (!row.registered) problems.push('arquivo sem registro');
  if (row.loadedN && plaza.has(name) && !detailed.has(name))
    problems.push('normal carregada, mas o mapa desenha só a leve');
  if (!row.loadedN && !row.loadedL)
    problems.push(row.text ? 'citado no código, mas nada o carrega' : 'sem uso');
  row.verdict = problems.length ? problems.join('; ') : 'ok';
  return row;
});

const yes = (value: boolean): string => (value ? 'sim' : '**não**');
const kb = (bytes: number | undefined): string =>
  bytes === undefined ? '—' : `${Math.round(bytes / 1024)}`;
const count = (predicate: (row: Row) => boolean): number => rows.filter(predicate).length;

const out: string[] = [];
out.push('# Modelos 3D: pastas, registro, carga e uso', '');
out.push(
  `Gerado por \`scripts/models-doc.ts\` em ${new Date().toISOString().slice(0, 10)}. Para refazer: \`npx vite-node scripts/models-doc.ts\`.`,
  '',
);
out.push('## Como o jogo usa as duas pastas', '');
out.push(
  '- `public/models/` é o original (alvos vistos de perto, ferramentas, raros, estações). `public/models-light/` é o leve, com os mesmos nomes, partes e encaixes.',
  "- `config/quality.ts` aponta `modelsDir: 'models'` nos três níveis (Leve, Normal, Alta): a pasta do nível é sempre a normal. A leve é carregada à parte (`ModelStore.loadLight`, em `render/model-loader.ts`).",
  '- Carga na abertura (`app/main.ts`): a pasta normal recebe as camadas, ferramentas, raros, mapa da praça, alvos e ferramentas de chão; a leve recebe os alvos com detalhe e o mapa da praça.',
  '- O mapa (`render/layout-view.ts`) desenha **sempre a leve**. Solto, monte e objeto grande (`render/target-pools.ts`) usam a leve de longe e a normal dentro de `normalDrawMeters` (5, 9 ou 25 m por nível). Sujeira e ralo ficam na normal.',
  '',
);
out.push('## Resumo', '');
out.push(`| O quê | Quantidade |`, `|---|---|`);
out.push(`| Arquivos em \`public/models/\` | ${normal.size} |`);
out.push(`| Arquivos em \`public/models-light/\` | ${light.size} |`);
out.push(`| Modelos no registro (\`config/models.ts\`) | ${registry.size} |`);
out.push(`| Com as duas versões | ${count((r) => r.hasNormal && r.hasLight)} |`);
out.push(`| Carregados no jogo (normal) | ${count((r) => r.loadedN)} |`);
out.push(`| Carregados no jogo (leve) | ${count((r) => r.loadedL)} |`);
out.push(
  `| Cadastrados e guardados, sem carga (reserva) | ${count((r) => !r.loadedN && !r.loadedL)} |`,
);
out.push(
  `| Com algum achado abaixo | ${count((r) => r.verdict !== 'ok' && !r.verdict.startsWith('sem uso'))} |`,
  '',
);

const folders = [...new Set(rows.map((r) => r.path.split('/')[0]))];
out.push('## Tabela completa', '');
out.push(
  'Colunas: **N** e **L** = existe o arquivo normal / leve. **Reg.** = está em `config/models.ts`. **Carga N / L** = o jogo carrega a versão. **Código** = o nome aparece entre aspas em `src/`. **Papel** = como o desenho usa. **Achado** = o que revisar.',
  '',
);
for (const folder of folders) {
  const list = rows.filter((r) => r.path.startsWith(`${folder}/`));
  out.push(`### \`${folder}/\` (${list.length})`, '');
  out.push(
    '| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |',
    '|---|---|---|---|---|---|---|---|---|---|',
  );
  for (const r of list) {
    out.push(
      `| \`${r.name}\` | ${r.group} | ${kb(normal.get(r.path))} | ${kb(light.get(r.path))} | ${yes(r.registered)} | ${yes(r.loadedN)} | ${yes(r.loadedL)} | ${yes(r.text)} | ${r.role} | ${r.verdict} |`,
    );
  }
  out.push('');
}

const reserve = rows.filter((r) => !r.loadedN && !r.loadedL);
out.push('## Revisão', '');
out.push('### 1. Pasta × registro × código', '');
const orphanFiles = rows.filter((r) => !r.registered);
const missing = rows.filter((r) => !r.hasNormal || !r.hasLight);
out.push(
  `- Arquivos sem registro: ${orphanFiles.length ? orphanFiles.map((r) => `\`${r.path}\``).join(', ') : 'nenhum'}.`,
);
out.push(
  `- Registrados sem arquivo, ou sem uma das versões: ${missing.length ? missing.map((r) => `\`${r.path}\``).join(', ') : 'nenhum'}.`,
);
out.push(
  `- As duas pastas têm ${normal.size === light.size ? 'a mesma quantidade' : 'quantidades diferentes'} de arquivos (${normal.size} e ${light.size}).`,
  '',
);
out.push('### 2. Carga × desenho', '');
const wasted = rows.filter(
  (r) => r.loadedN && plaza.has(r.name) && !detailed.has(r.name) && !targets.has(r.name),
);
out.push(
  `- **Normal carregada e nunca desenhada:** ${wasted.length} modelos do mapa (\`render/layout-view.ts\` usa só a leve). Provavelmente ocupam memória à toa (confirmar antes de tirar da carga): ${wasted.map((r) => `\`${r.name}\``).join(', ') || 'nenhum'}. Quem pede a normal por outro motivo (por exemplo \`bench\`, \`car\`, \`tree\`) não entra nessa conta.`,
);
out.push(
  '- O modelo `final-plug` e os raros são desenhados só na versão normal (a leve existe, mas não é carregada).',
  '',
);
out.push('### 3. Reserva (cadastrados, guardados, sem carga)', '');
out.push(`São ${reserve.length}. Nenhum foi apagado, por decisão do dono:`, '');
for (const folder of folders) {
  const list = reserve.filter((r) => r.path.startsWith(`${folder}/`));
  if (list.length) out.push(`- \`${folder}/\`: ${list.map((r) => `\`${r.name}\``).join(', ')}`);
}
out.push('');
out.push('### 4. Modelos do lote 8', '');
const lote8 = rows.filter((r) => r.group === 'lote8');
out.push(
  `Chegaram ${lote8.length} (ferramentas, lixos e montes). Estão cadastrados e nas duas pastas, mas **nenhum entra no sorteio da praça nem é carregado**: lixos e montes novos dependem do tópico 157, e o machado, a marreta e as versões 2 e 3 das ferramentas dos tópicos 153 e 155.`,
  '',
);
writeFileSync('docs/modelos-3d.md', `${out.join('\n')}\n`);
console.log(`ok: ${rows.length} modelos`);
