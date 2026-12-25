// Os mapas da feira e do parque, já lidos e conferidos.
import { lerMapaDaRegiao } from '#configuracao/regioes/ler-mapa-da-regiao';
import feiraEmJson from './mapas/region-market.json';
import parqueEmJson from './mapas/region-park.json';

export const MAPA_DA_FEIRA = lerMapaDaRegiao(feiraEmJson);
export const MAPA_DO_PARQUE = lerMapaDaRegiao(parqueEmJson);
