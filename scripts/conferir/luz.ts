// Falha quando um mapa mudou e a luz dele não foi regravada (`make luz`).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const MAPAS = [
  { mapa: 'plaza-base', luz: 'light', regiao: 'plaza' },
  { mapa: 'region-market', luz: 'light-market', regiao: 'market' },
  { mapa: 'region-park', luz: 'light-park', regiao: 'park' },
];

for (const { mapa, luz, regiao } of MAPAS) {
  const arquivo = `src/configuracao/regioes/mapas/${mapa}.json`;
  const atual = createHash('sha256').update(readFileSync(arquivo)).digest('hex');
  const indice = JSON.parse(readFileSync(`public/baked/${luz}.json`, 'utf8')) as {
    mapSha256?: string;
  };
  if (atual === indice.mapSha256) continue;
  console.error(`A luz gravada é de outro mapa (${arquivo} mudou). Rode "make luz R=${regiao}".`);
  process.exitCode = 1;
}
