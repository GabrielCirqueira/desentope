// Falha quando o mapa mudou e a luz da praça não foi regravada (`make luz`).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const MAP = 'src/configuracao/regioes/mapas/plaza-base.json';
const INDEX = 'public/baked/light.json';

const current = createHash('sha256').update(readFileSync(MAP)).digest('hex');
const baked = (JSON.parse(readFileSync(INDEX, 'utf8')) as { mapSha256?: string }).mapSha256;
if (current !== baked) {
  console.error(`A luz gravada é de outro mapa. Rode "make luz" (${MAP} mudou).`);
  process.exit(1);
}
