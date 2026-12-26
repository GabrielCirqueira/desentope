import type { ToolViewId } from '#configuracao/ferramentas/comum/sensacao-na-mao';

/** O que se pede de Força para cada ferramenta aparecer na mão. */
interface Rule {
  tool: ToolViewId;
  strength?: number;
}

export type Activity = 'pile' | 'big' | 'drain';

/**
 * A ferramenta de cada atividade, da mais simples para a mais forte: vale a última regra cujos
 * níveis a pessoa já tem. Os níveis de Força são os de `TOOLS` (pá 4, gancho 8, mangueira 12).
 */
export const ACTIVITY_TOOLS: Record<Activity, readonly Rule[]> = {
  pile: [{ tool: 'hand' }, { tool: 'shovel', strength: 4 }],
  big: [{ tool: 'hand' }, { tool: 'hook', strength: 8 }],
  drain: [{ tool: 'hand' }, { tool: 'hook', strength: 8 }],
};

/** A ferramenta da atividade, para este nível. */
export function toolFor(activity: Activity, strengthLevel: number): ToolViewId {
  let chosen: ToolViewId = ACTIVITY_TOOLS[activity][0]?.tool ?? 'hand';
  for (const rule of ACTIVITY_TOOLS[activity]) {
    if (strengthLevel >= (rule.strength ?? 0)) {
      chosen = rule.tool;
    }
  }
  return chosen;
}
