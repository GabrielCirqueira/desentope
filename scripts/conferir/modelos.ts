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
const PASTAS = ['models', 'models-light'];
const MODELOS_ESPERADOS = 319;
const LIMITES_DA_PASTA: Record<string, number> = {
  trash: 900,
  rares: 5_000,
  tools: 10_000,
  scenery: 6_000,
  stations: 20_000,
  clog: 38_000,
  // Kit modular da praça.
  kit: 1_500,
  props: 2_500,
  big: 1_000,
  piles: 6_500,
  dirt: 500,
  drains: 3_700,
  // Lotes 9 e 10 (modelos guardados).
  people: 4_500,
};
/** Os modelos da reabertura, da feira e do parque têm limite maior que o resto da pasta (kit e props 6.000, big 5.000). */
const LIMITES_DA_CIDADE = new Map<string, number>([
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
// Peças de destaque do cenário têm limite maior. Ver docs/referencia/estilo-visual.md.
const LIMITE_DO_DESTAQUE = 20_000;
const DESTAQUES = new Set([
  'platform',
  'newsstand',
  'car',
  'vacuum-truck',
  'plaza-floor',
  'sidewalk',
]);

function lerGlb(caminho: string): { gltf: Gltf; cuba: Buffer } {
  const arquivo = readFileSync(caminho);
  if (arquivo.toString('latin1', 0, 4) !== 'glTF') throw new Error('não é um arquivo GLB');
  const comprimentoDoJson = arquivo.readUInt32LE(12);
  const gltf = JSON.parse(arquivo.toString('utf8', 20, 20 + comprimentoDoJson)) as Gltf;
  return { gltf, cuba: arquivo.subarray(20 + comprimentoDoJson + 8) };
}

function contarTriangulos(gltf: Gltf): number {
  let total = 0;
  for (const malha of gltf.meshes ?? []) {
    for (const primitive of malha.primitives) {
      const accessor = gltf.accessors[primitive.indices ?? primitive.attributes.POSITION ?? -1];
      total += (accessor?.count ?? 0) / 3;
    }
  }
  return total;
}

function hashDaPaleta({ gltf, cuba }: { gltf: Gltf; cuba: Buffer }): string {
  const hash = createHash('sha1');
  for (const imagem of gltf.images ?? []) {
    const desenho = gltf.bufferViews[imagem.bufferView ?? -1];
    if (desenho)
      hash.update(
        cuba.subarray(desenho.byteOffset ?? 0, (desenho.byteOffset ?? 0) + desenho.byteLength),
      );
  }
  return hash.digest('hex');
}

const problems: string[] = [];
const palettes = new Map<string, string>();
const triangulosPorPasta: Record<string, number> = {};

for (const nomeDaPasta of PASTAS) {
  const raiz = join(PUBLIC, nomeDaPasta);
  const arquivos = readdirSync(raiz, { recursive: true, encoding: 'utf8' }).filter((f) =>
    f.endsWith('.glb'),
  );
  let triangulos = 0;
  for (const arquivo of arquivos.sort()) {
    const pasta = basename(dirname(arquivo));
    const nome = basename(arquivo, '.glb');
    const rotulo = `${nomeDaPasta}/${arquivo}`;
    try {
      const glb = lerGlb(join(raiz, arquivo));
      const quantidade = contarTriangulos(glb.gltf);
      triangulos += quantidade;
      const limite = DESTAQUES.has(nome)
        ? LIMITE_DO_DESTAQUE
        : (LIMITES_DA_CIDADE.get(nome) ?? LIMITES_DA_PASTA[pasta]);
      if (limite === undefined) problems.push(`${rotulo}: pasta sem limite definido`);
      else if (quantidade > limite)
        problems.push(`${rotulo}: ${quantidade} triângulos, limite ${limite}`);
      palettes.set(hashDaPaleta(glb), rotulo);
    } catch (erro) {
      problems.push(`${rotulo}: ${String(erro)}`);
    }
  }
  triangulosPorPasta[nomeDaPasta] = triangulos;
  if (arquivos.length !== MODELOS_ESPERADOS) {
    problems.push(
      `${nomeDaPasta}: ${arquivos.length} modelos encontrados, esperados ${MODELOS_ESPERADOS}`,
    );
  }
}

if (palettes.size > 1) problems.push(`paletas diferentes: ${[...palettes.values()].join(', ')}`);

for (const [nomeDaPasta, triangulos] of Object.entries(triangulosPorPasta)) {
  console.log(
    `${nomeDaPasta}: ${MODELOS_ESPERADOS} modelos, ${triangulos.toLocaleString('pt-BR')} triângulos.`,
  );
}
if (problems.length > 0) {
  console.error(`Problemas (${problems.length}):\n  - ${problems.join('\n  - ')}`);
  process.exitCode = 1;
} else {
  console.log('Tudo certo com os modelos.');
}
