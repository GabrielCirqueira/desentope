import { type Activity, toolFor } from '../config/activity-tools';
import type { ToolViewId } from '../config/tool-feel';
import type { GameState } from '../sim/state';
import type { ToolView } from './tool-view';

/** Qual atividade a pessoa faz agora: varrendo, ou o tipo do alvo mirado. */
function activityOf(state: GameState): Activity | null {
  if (state.sweeping) return 'sweep';
  const aimed = state.targets[state.aimTarget];
  return aimed && aimed.piecesLeft > 0 ? aimed.kind : null;
}

/**
 * A ferramenta que aparece na mão. Sem alvo nem varredura, a que já estava continua; assim olhar
 * para o céu não faz a ferramenta trocar.
 */
export function createHandTool(view: ToolView): (state: GameState) => void {
  let current: ToolViewId = 'hand';
  let levelsKey = -1;
  /** A troca é rápida se mudou de alvo, e lenta (com brilho) se foi nível novo. */
  return (state) => {
    const { strength, reach } = state.levels;
    const key = strength * 100 + reach;
    const quick = key === levelsKey || levelsKey < 0;
    levelsKey = key;
    const activity = activityOf(state);
    if (activity) current = toolFor(activity, strength, reach);
    // Subir de nível troca a ferramenta mesmo sem alvo.
    else if (!quick) current = toolFor('loose', strength, reach);
    view.setTool(current, quick);
  };
}
