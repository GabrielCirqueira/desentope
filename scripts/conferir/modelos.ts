// Confere os modelos de public/models e public/models-light: limite de triângulos, paleta única
// (a mesma nas duas pastas) e quantidade.
// Uso: npm run models:check
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

interface Gltf {
  accessors: { count: number }[];
  bufferViews: { byteOffset?: number; byteLength: number }[];
  images?: { name?: string; bufferView?: number }[];
  meshes?: { primitives: { indices?: number; attributes: Record<string, number> }[] }[];
}

const PUBLIC = join(import.meta.dirname, '..', '..', 'public');
const FOLDERS = ['models', 'models-light'];
const EXPECTED_MODELS = 319;
const FOLDER_LIMITS: Record<string, number> = {
  trash: 900,
  rares: 5_000,
  tools: 10_000,
  scenery: 6_000,
  stations: 20_000,
  clog: 38_000,
  // Kit modular da praça (tópico 41).
  kit: 1_500,
  props: 2_500,
  big: 1_000,
  piles: 6_500,
  dirt: 500,
  drains: 3_700,
  // Lotes 9 e 10 (modelos guardados).
  people: 4_500,
};
/** Os modelos novos dos lotes 9 e 10 têm limite maior que o resto da pasta (kit e props 6.000, big 5.000). */
const LOTE9_LIMITS = new Map<string, number>([
  ['shop-bakery', 6000],
  ['shop-pharmacy', 6000],
  ['shop-market', 6000],
  ['shop-bar', 6000],
  ['shop-icecream', 6000],
  ['shop-barber', 6000],
  ['shop-florist', 6000],
  ['shop-bookstore', 6000],
  ['shop-closed', 6000],
  ['bench-broken', 6000],
  ['lamp-post-broken', 6000],
  ['fountain-broken', 6000],
  ['swing-broken', 6000],
  ['bus-stop-broken', 6000],
  ['popcorn-cart-broken', 6000],
  ['planter-square-broken', 6000],
  ['cafe-table-broken', 6000],
  ['stall-fruit', 6000],
  ['stall-fish', 6000],
  ['stall-pastel', 6000],
  ['crate-wood', 6000],
  ['crate-tomato', 6000],
  ['market-scale', 6000],
  ['grain-sacks', 6000],
  ['shopping-trolley', 6000],
  ['piano', 5000],
  ['vending-machine', 5000],
  ['rowboat', 5000],
  ['kiddie-pool', 5000],
  ['filing-cabinet', 5000],
  ['concrete-mixer', 5000],
  ['water-tank', 5000],
  ['pool-table', 5000],
  ['arcade', 5000],
]);
// Peças de destaque do cenário têm limite maior. Ver docs/referencia/tecnico.md.
const HIGHLIGHT_LIMIT = 20_000;
const HIGHLIGHTS = new Set([
  'platform',
  'newsstand',
  'car',
  'vacuum-truck',
  'plaza-floor',
  'sidewalk',
]);

function readGlb(path: string): { gltf: Gltf; bin: Buffer } {
  const file = readFileSync(path);
  if (file.toString('latin1', 0, 4) !== 'glTF') throw new Error('não é um arquivo GLB');
  const jsonLength = file.readUInt32LE(12);
  const gltf = JSON.parse(file.toString('utf8', 20, 20 + jsonLength)) as Gltf;
  return { gltf, bin: file.subarray(20 + jsonLength + 8) };
}

function countTriangles(gltf: Gltf): number {
  let total = 0;
  for (const mesh of gltf.meshes ?? []) {
    for (const primitive of mesh.primitives) {
      const accessor = gltf.accessors[primitive.indices ?? primitive.attributes.POSITION ?? -1];
      total += (accessor?.count ?? 0) / 3;
    }
  }
  return total;
}

function paletteHash({ gltf, bin }: { gltf: Gltf; bin: Buffer }): string {
  const hash = createHash('sha1');
  for (const image of gltf.images ?? []) {
    const view = gltf.bufferViews[image.bufferView ?? -1];
    if (view)
      hash.update(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));
  }
  return hash.digest('hex');
}

const problems: string[] = [];
const palettes = new Map<string, string>();
const trianglesByFolder: Record<string, number> = {};

for (const folderName of FOLDERS) {
  const root = join(PUBLIC, folderName);
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) =>
    f.endsWith('.glb'),
  );
  let triangles = 0;
  for (const file of files.sort()) {
    const folder = basename(dirname(file));
    const name = basename(file, '.glb');
    const label = `${folderName}/${file}`;
    try {
      const glb = readGlb(join(root, file));
      const count = countTriangles(glb.gltf);
      triangles += count;
      const limit = HIGHLIGHTS.has(name)
        ? HIGHLIGHT_LIMIT
        : (LOTE9_LIMITS.get(name) ?? FOLDER_LIMITS[folder]);
      if (limit === undefined) problems.push(`${label}: pasta sem limite definido`);
      else if (count > limit) problems.push(`${label}: ${count} triângulos, limite ${limit}`);
      palettes.set(paletteHash(glb), label);
    } catch (error) {
      problems.push(`${label}: ${String(error)}`);
    }
  }
  trianglesByFolder[folderName] = triangles;
  if (files.length !== EXPECTED_MODELS) {
    problems.push(
      `${folderName}: ${files.length} modelos encontrados, esperados ${EXPECTED_MODELS}`,
    );
  }
}

if (palettes.size > 1) problems.push(`paletas diferentes: ${[...palettes.values()].join(', ')}`);

for (const [folderName, triangles] of Object.entries(trianglesByFolder)) {
  console.log(
    `${folderName}: ${EXPECTED_MODELS} modelos, ${triangles.toLocaleString('pt-BR')} triângulos.`,
  );
}
if (problems.length > 0) {
  console.error(`Problemas (${problems.length}):\n  - ${problems.join('\n  - ')}`);
  process.exitCode = 1;
} else {
  console.log('Tudo certo com os modelos.');
}
