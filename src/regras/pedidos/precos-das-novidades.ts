// Quanto custam as duas primeiras compras que viram novidade.

import { CUSTO_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { CONSERTOS } from '#configuracao/reabertura/consertos';

export const PRECO_DO_RASTELO_EM_DINHEIRO = CUSTO_DAS_FERRAMENTAS_DE_GARI.rake?.custoDaBase ?? 0;
export const PRECO_DO_CONSERTO_EM_DINHEIRO = CONSERTOS[0]?.precoEmDinheiro ?? 0;
