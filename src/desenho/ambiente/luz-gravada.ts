// Lê a luz calculada antes (`make luz`) e a põe nos modelos.
import {
  BufferAttribute,
  type BufferGeometry,
  DataTexture,
  LinearFilter,
  RedFormat,
  UnsignedByteType,
  Vector4,
} from 'three';
import type { DirecaoDosModelos } from '#configuracao/qualidade/pastas-dos-modelos';

/** [onde começa, quantos bytes] de cada malha, na ordem em que o modelo é percorrido. */
type Malhas = [number, number][];

/** Os detalhados não têm luz gravada: a sombra dos cantos já vem na cor de cada ponta. */
interface Indice {
  items: Partial<Record<DirecaoDosModelos, Malhas[]>>;
  models: Partial<Record<DirecaoDosModelos, Record<string, Malhas>>>;
  floor: { offset: number; size: number; minX: number; minZ: number; meters: number };
}

export interface LuzGravada {
  /** Malhas de um modelo solto (lixo, monte, sujeira, mão), pelo caminho sem `.glb`. */
  modelo(direcao: DirecaoDosModelos, caminho: string): Uint8Array[];
  /** Malhas da peça do mapa que está nesta posição da lista. */
  item(direcao: DirecaoDosModelos, indice: number): Uint8Array[];
  /** A sombra de contato do chão, vista de cima. */
  floor: DataTexture;
  /** x e z do canto do mapa do chão e o lado dele em metros. */
  areaDoChao: Vector4;
}

async function buscarArquivo(url: string): Promise<Response> {
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error(`${url}: ${resposta.status}`);
  return resposta;
}

/** O que `make luz` gravou em public/baked. */
export async function carregarLuzGravada(nome = 'light'): Promise<LuzGravada> {
  const [indice, dados] = await Promise.all([
    buscarArquivo(`baked/${nome}.json`).then((r) => r.json() as Promise<Indice>),
    buscarArquivo(`baked/${nome}.bin`).then((r) => r.arrayBuffer()),
  ]);
  const fatia = ([comeco, comprimento]: [number, number]) =>
    new Uint8Array(dados, comeco, comprimento);
  const {
    offset: desvio,
    size: tamanho,
    minX: xMinimo,
    minZ: zMinimo,
    meters: metros,
  } = indice.floor;
  const chao = new DataTexture(
    new Uint8Array(dados, desvio, tamanho * tamanho),
    tamanho,
    tamanho,
    RedFormat,
    UnsignedByteType,
  );
  chao.magFilter = LinearFilter;
  chao.minFilter = LinearFilter;
  chao.needsUpdate = true;
  return {
    modelo: (direcao, caminho) => (indice.models[direcao]?.[caminho] ?? []).map(fatia),
    item: (direcao, posicao) => (indice.items[direcao]?.[posicao] ?? []).map(fatia),
    floor: chao,
    areaDoChao: new Vector4(xMinimo, zMinimo, metros, 0),
  };
}

let avisado = false;

/**
 * Grava na geometria quanto cada vértice está tampado. Guardado ao contrário (0 = aberto) para a
 * geometria sem luz gravada sair clara, não preta.
 */
export function definirOclusao(geometria: BufferGeometry, luz: Uint8Array | undefined): void {
  const quantidade = geometria.getAttribute('position').count;
  const valores = new Uint8Array(quantidade);
  if (luz && luz.length === quantidade) {
    for (let i = 0; i < quantidade; i++) valores[i] = 255 - (luz[i] ?? 255);
  } else if (luz && !avisado) {
    avisado = true;
    console.warn('A luz gravada não bate com os modelos. Rode `make luz`.');
  }
  geometria.setAttribute('occlusion', new BufferAttribute(valores, 1, true));
}
