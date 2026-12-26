// Quanto custam as duas primeiras compras que viram novidade.

import { GARI_TOOL_COST } from '#configuracao/ferramentas/comum/ferramentas';
import { REPAIRS } from '#configuracao/reabertura/consertos';

export const RAKE_PRICE_DOLLARS = GARI_TOOL_COST.rake?.baseCost ?? 0;
export const REPAIR_PRICE_DOLLARS = REPAIRS[0]?.priceDollars ?? 0;
