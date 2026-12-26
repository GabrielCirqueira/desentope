// Confere os modelos das quatro pastas de `public/`: limite de triângulos, paleta única (a mesma em
// todas) e quantidade. Nos detalhados, também a cor das pontas e os nomes das partes.
// Uso: npm run models:check
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { LIMITES_DO_DETALHADO, LIMITES_DO_LETREIRO_DE_LONGE } from './limites-do-detalhado.ts';

interface Gltf {
  nodes?: { name?: string }[];
  accessors: { count: number }[];
  bufferViews: { byteOffset?: number; byteLength: number }[];
  images?: { name?: string; bufferView?: number }[];
  meshes?: { primitives: { indices?: number; attributes: Record<string, number> }[] }[];
}

const PUBLIC = join(import.meta.dirname, '..', '..', 'public');
const PASTAS = ['models', 'models-light', 'models-detail', 'models-detail-far'];
/** Quantos modelos cada pasta tem. O que falta nas detalhadas está em `pastas-dos-modelos.ts`. */
const QUANTIDADE_ESPERADA: Record<string, number> = {
  models: 319,
  'models-light': 319,
  'models-detail': 303,
  'models-detail-far': 234,
};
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

function limiteDe(nomeDaPasta: string, pasta: string, nome: string): number | undefined {
  if (nomeDaPasta === 'models-detail') return LIMITES_DO_DETALHADO[pasta]?.[0];
  if (nomeDaPasta === 'models-detail-far')
    return LIMITES_DO_LETREIRO_DE_LONGE.get(nome) ?? LIMITES_DO_DETALHADO[pasta]?.[1];
  if (DESTAQUES.has(nome)) return LIMITE_DO_DESTAQUE;
  return LIMITES_DA_CIDADE.get(nome) ?? LIMITES_DA_PASTA[pasta];
}

const nomesDasPartes = (gltf: Gltf): Set<string> =>
  new Set((gltf.nodes ?? []).flatMap(({ name }) => (name ? [name] : [])));

/** Sem a cor das pontas o modelo sai preto; sem uma parte com nome, ela não se mexe no jogo. */
function conferirDetalhado(rotulo: string, arquivo: string, gltf: Gltf): void {
  const pecas = (gltf.meshes ?? []).flatMap((malha) => malha.primitives);
  if (pecas.some(({ attributes }) => attributes.COLOR_0 === undefined))
    problems.push(`${rotulo}: falta a cor das pontas`);
  const partes = nomesDasPartes(gltf);
  const faltam = [...nomesDasPartes(lerGlb(join(PUBLIC, 'models', arquivo)).gltf)].filter(
    (nome) => !partes.has(nome),
  );
  if (faltam.length > 0) problems.push(`${rotulo}: faltam as partes ${faltam.join(', ')}`);
}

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
      const limite = limiteDe(nomeDaPasta, pasta, nome);
      if (nomeDaPasta.startsWith('models-detail')) conferirDetalhado(rotulo, arquivo, glb.gltf);
      if (limite === undefined) problems.push(`${rotulo}: pasta sem limite definido`);
      else if (quantidade > limite)
        problems.push(`${rotulo}: ${quantidade} triângulos, limite ${limite}`);
      palettes.set(hashDaPaleta(glb), rotulo);
    } catch (erro) {
      problems.push(`${rotulo}: ${String(erro)}`);
    }
  }
  triangulosPorPasta[nomeDaPasta] = triangulos;
  const esperados = QUANTIDADE_ESPERADA[nomeDaPasta];
  if (arquivos.length !== esperados)
    problems.push(`${nomeDaPasta}: ${arquivos.length} modelos encontrados, esperados ${esperados}`);
}

if (palettes.size > 1) problems.push(`paletas diferentes: ${[...palettes.values()].join(', ')}`);

for (const [nomeDaPasta, triangulos] of Object.entries(triangulosPorPasta)) {
  console.log(
    `${nomeDaPasta}: ${QUANTIDADE_ESPERADA[nomeDaPasta]} modelos, ${triangulos.toLocaleString('pt-BR')} triângulos.`,
  );
}
if (problems.length > 0) {
  console.error(`Problemas (${problems.length}):\n  - ${problems.join('\n  - ')}`);
  process.exitCode = 1;
} else {
  console.log('Tudo certo com os modelos.');
}
