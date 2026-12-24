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

const PUBLIC = join(import.meta.dirname, '..', 'public');
const FOLDERS = ['models', 'models-light'];
const EXPECTED_MODELS = 213;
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
};
// Peças de destaque do cenário têm limite maior. Ver docs/tecnico.md.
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
      const limit = HIGHLIGHTS.has(name) ? HIGHLIGHT_LIMIT : FOLDER_LIMITS[folder];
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
