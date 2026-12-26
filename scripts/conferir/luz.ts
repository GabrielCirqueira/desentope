// Falha quando o mapa mudou e a luz da praça não foi regravada (`make luz`).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const MAPA = 'src/configuracao/regioes/mapas/plaza-base.json';
const INDICE = 'public/baked/light.json';

const atual = createHash('sha256').update(readFileSync(MAPA)).digest('hex');
const gravado = (JSON.parse(readFileSync(INDICE, 'utf8')) as { mapSha256?: string }).mapSha256;
if (atual !== gravado) {
  console.error(`A luz gravada é de outro mapa. Rode "make luz" (${MAPA} mudou).`);
  process.exit(1);
}
