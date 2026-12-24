import { REACH } from './loose';
import type { ToolViewId } from './tool-feel';

/** O que se pede de Força e de Alcance para cada ferramenta aparecer na mão. */
interface Rule {
  tool: ToolViewId;
  strength?: number;
  reach?: number;
}

export type Activity = 'loose' | 'pile' | 'big' | 'dirt' | 'drain' | 'sweep';

/**
 * A ferramenta de cada atividade, da mais simples para a mais forte: vale a última regra cujos
 * níveis a pessoa já tem. Os níveis de Força são os de `TOOLS` (pá 4, gancho 8, mangueira 12).
 */
export const ACTIVITY_TOOLS: Record<Activity, readonly Rule[]> = {
  loose: [
    { tool: 'hand' },
    { tool: 'grabber', reach: REACH.grabberLevel },
    { tool: 'suction', reach: REACH.suctionLevel },
  ],
  pile: [{ tool: 'hand' }, { tool: 'shovel', strength: 4 }],
  big: [{ tool: 'hand' }, { tool: 'hook', strength: 8 }],
  dirt: [{ tool: 'broom' }, { tool: 'hose', strength: 12 }],
  drain: [{ tool: 'hand' }, { tool: 'hook', strength: 8 }],
  sweep: [{ tool: 'rake' }, { tool: 'blower', reach: REACH.blowerLevel }],
};

/** A ferramenta da atividade, para estes níveis. */
export function toolFor(activity: Activity, strengthLevel: number, reachLevel: number): ToolViewId {
  let chosen: ToolViewId = ACTIVITY_TOOLS[activity][0]?.tool ?? 'hand';
  for (const rule of ACTIVITY_TOOLS[activity]) {
    if (strengthLevel >= (rule.strength ?? 0) && reachLevel >= (rule.reach ?? 0)) {
      chosen = rule.tool;
    }
  }
  return chosen;
}
