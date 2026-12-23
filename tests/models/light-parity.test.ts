import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

interface GltfNode {
  name?: string;
  mesh?: number;
  translation?: number[];
  rotation?: number[];
  scale?: number[];
}

interface Gltf {
  nodes?: GltfNode[];
  accessors: { count: number }[];
  meshes?: { primitives: { indices?: number; attributes: Record<string, number> }[] }[];
}

const listGlb = (dir: string) =>
  readdirSync(join('public', dir), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.glb'))
    .map((file) => file.replaceAll('\\', '/'))
    .sort();

/** Lê só o cabeçalho JSON do arquivo, sem carregar o modelo. */
function readGltf(dir: string, file: string): Gltf {
  const bytes = readFileSync(join('public', dir, file));
  return JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12))) as Gltf;
}

const triangles = (gltf: Gltf): number =>
  (gltf.meshes ?? []).reduce(
    (total, mesh) =>
      total +
      mesh.primitives.reduce((sum, primitive) => {
        const accessor = gltf.accessors[primitive.indices ?? primitive.attributes.POSITION ?? -1];
        return sum + (accessor?.count ?? 0) / 3;
      }, 0),
    0,
  );

const round = (values: number[] | undefined) => values?.map((value) => Number(value.toFixed(4)));
const describeNodes = (gltf: Gltf) =>
  (gltf.nodes ?? [])
    .map((node) => ({
      name: node.name,
      hasMesh: node.mesh !== undefined,
      translation: round(node.translation),
      rotation: round(node.rotation),
      scale: round(node.scale),
    }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));

const original = listGlb('models');
const light = listGlb('models-light');

describe('modelos leves e originais', () => {
  it('têm os mesmos arquivos', () => {
    expect(light).toEqual(original);
    expect(original).toHaveLength(210);
  });

  it.each(original)('%s: mesmas partes e encaixes, com menos triângulos', (file) => {
    const a = readGltf('models', file);
    const b = readGltf('models-light', file);
    // Partes que se mexem e encaixes são nós com nome: não podem sumir nem mudar de lugar.
    expect(describeNodes(b)).toEqual(describeNodes(a));
    expect(triangles(b)).toBeLessThanOrEqual(triangles(a));
  });
});
