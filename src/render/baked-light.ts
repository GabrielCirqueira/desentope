import {
  BufferAttribute,
  type BufferGeometry,
  DataTexture,
  LinearFilter,
  RedFormat,
  UnsignedByteType,
  Vector4,
} from 'three';
import type { ModelsDir } from '#configuracao/qualidade/niveis';

/** [onde começa, quantos bytes] de cada malha, na ordem em que o modelo é percorrido. */
type Meshes = [number, number][];

interface Index {
  items: Record<ModelsDir, Meshes[]>;
  models: Record<ModelsDir, Record<string, Meshes>>;
  floor: { offset: number; size: number; minX: number; minZ: number; meters: number };
}

export interface BakedLight {
  /** Malhas de um modelo solto (lixo, monte, sujeira, mão), pelo caminho sem `.glb`. */
  model(dir: ModelsDir, path: string): Uint8Array[];
  /** Malhas da peça do mapa que está nesta posição da lista. */
  item(dir: ModelsDir, index: number): Uint8Array[];
  /** A sombra de contato do chão, vista de cima. */
  floor: DataTexture;
  /** x e z do canto do mapa do chão e o lado dele em metros. */
  floorArea: Vector4;
}

async function fetchFile(url: string): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response;
}

/** O que `make luz` gravou em public/baked. */
export async function loadBakedLight(name = 'light'): Promise<BakedLight> {
  const [index, data] = await Promise.all([
    fetchFile(`baked/${name}.json`).then((r) => r.json() as Promise<Index>),
    fetchFile(`baked/${name}.bin`).then((r) => r.arrayBuffer()),
  ]);
  const slice = ([start, length]: [number, number]) => new Uint8Array(data, start, length);
  const { offset, size, minX, minZ, meters } = index.floor;
  const floor = new DataTexture(
    new Uint8Array(data, offset, size * size),
    size,
    size,
    RedFormat,
    UnsignedByteType,
  );
  floor.magFilter = LinearFilter;
  floor.minFilter = LinearFilter;
  floor.needsUpdate = true;
  return {
    model: (dir, path) => (index.models[dir][path] ?? []).map(slice),
    item: (dir, position) => (index.items[dir][position] ?? []).map(slice),
    floor,
    floorArea: new Vector4(minX, minZ, meters, 0),
  };
}

let warned = false;

/**
 * Grava na geometria quanto cada vértice está tampado. Guardado ao contrário (0 = aberto) para a
 * geometria sem luz gravada sair clara, não preta.
 */
export function setOcclusion(geometry: BufferGeometry, light: Uint8Array | undefined): void {
  const count = geometry.getAttribute('position').count;
  const values = new Uint8Array(count);
  if (light && light.length === count) {
    for (let i = 0; i < count; i++) values[i] = 255 - (light[i] ?? 255);
  } else if (light && !warned) {
    warned = true;
    console.warn('A luz gravada não bate com os modelos. Rode `make luz`.');
  }
  geometry.setAttribute('occlusion', new BufferAttribute(values, 1, true));
}
