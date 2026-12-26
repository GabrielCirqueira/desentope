// A Força que cada trabalho pede e a ferramenta que aparece na mão.
import type { IdDoDesenhoDaFerramenta } from '#configuracao/ferramentas/comum/sensacao-na-mao';

/** O que se pede de Força para cada ferramenta aparecer na mão. */
interface Regra {
  ferramenta: IdDoDesenhoDaFerramenta;
  strength?: number;
}

export type Atividade = 'pile' | 'big' | 'drain';

/**
 * A ferramenta de cada atividade, da mais simples para a mais forte: vale a última regra cujos
 * níveis a pessoa já tem. Os níveis de Força são os de `TOOLS` (pá 4, gancho 8, mangueira 12).
 */
export const FERRAMENTAS_DA_ATIVIDADE: Record<Atividade, readonly Regra[]> = {
  pile: [{ ferramenta: 'hand' }, { ferramenta: 'shovel', strength: 4 }],
  big: [{ ferramenta: 'hand' }, { ferramenta: 'hook', strength: 8 }],
  drain: [{ ferramenta: 'hand' }, { ferramenta: 'hook', strength: 8 }],
};

/** A ferramenta da atividade, para este nível. */
export function ferramentaPara(
  atividade: Atividade,
  nivelDaForca: number,
): IdDoDesenhoDaFerramenta {
  let escolhido: IdDoDesenhoDaFerramenta =
    FERRAMENTAS_DA_ATIVIDADE[atividade][0]?.ferramenta ?? 'hand';
  for (const regra of FERRAMENTAS_DA_ATIVIDADE[atividade]) {
    if (nivelDaForca >= (regra.strength ?? 0)) {
      escolhido = regra.ferramenta;
    }
  }
  return escolhido;
}
