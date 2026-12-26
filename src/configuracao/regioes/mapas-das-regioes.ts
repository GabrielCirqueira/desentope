// Os mapas da feira e do parque, já lidos.

import { interpretarMapaDaRegiao } from '#configuracao/regioes/ler-mapa-da-regiao';
import type { MapaDaRegiao } from '#configuracao/regioes/mapa-da-regiao';
import marketJson from './mapas/region-market.json';
import parkJson from './mapas/region-park.json';

export const MAPA_DA_FEIRA: MapaDaRegiao = interpretarMapaDaRegiao(marketJson);

export const MAPA_DO_PARQUE: MapaDaRegiao = interpretarMapaDaRegiao(parkJson);
