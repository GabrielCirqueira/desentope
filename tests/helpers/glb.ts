import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MODELS, type ModelName } from '../../src/config/models';

interface GltfNode {
  name: string;
  translation?: [number, number, number];
  mesh?: number;
}

/** Lê os nós de um modelo direto do cabeçalho JSON do arquivo .glb. */
export function readNodes(name: ModelName): GltfNode[] {
  const entry = MODELS.find((model) => model.name === name);
  if (!entry) throw new Error(`Modelo sem registro: ${name}`);
  const file = readFileSync(join('public/models', entry.path));
  const json = file.toString('utf8', 20, 20 + file.readUInt32LE(12));
  return (JSON.parse(json) as { nodes: GltfNode[] }).nodes;
}
