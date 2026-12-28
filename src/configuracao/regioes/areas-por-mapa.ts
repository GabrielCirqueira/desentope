// Que tabela de áreas vale em cada versão do mapa: o único lugar onde partida antiga e nova diferem.
import { AREAS_DA_FEIRA } from '#configuracao/feira/areas-da-feira';
import { AREAS, type RegrasDaArea } from '#configuracao/lixo/areas-da-praca';
import { AREAS_DO_PARQUE } from '#configuracao/parque/areas-do-parque';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

type AreasDasRegioes = Readonly<Record<IdDaRegiao, readonly RegrasDaArea[]>>;

const DO_COMECO: AreasDasRegioes = { plaza: AREAS, market: AREAS_DA_FEIRA, park: AREAS_DO_PARQUE };

export const AREAS_POR_MAPA: Readonly<Record<number, AreasDasRegioes>> = {
  1: DO_COMECO,
  2: DO_COMECO,
};
