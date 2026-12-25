// Quanto custam as duas primeiras compras que viram novidade.
import { REPAIRS } from '../config/repairs';
import { GARI_TOOL_COST } from '../config/tools';

export const RAKE_PRICE_DOLLARS = GARI_TOOL_COST.rake?.baseCost ?? 0;
export const REPAIR_PRICE_DOLLARS = REPAIRS[0]?.priceDollars ?? 0;
