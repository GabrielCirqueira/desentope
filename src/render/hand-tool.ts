import { type Activity, toolFor } from '../config/activity-tools';
import type { ToolViewId } from '../config/tool-feel';
import type { GameState } from '../sim/state';
import type { ToolView } from './tool-view';

/** Qual atividade a pessoa faz agora: o tipo do alvo que se puxa. */
function activityOf(state: GameState): Activity | null {
  const aimed = state.targets[state.aimTarget];
  if (!aimed || aimed.piecesLeft === 0) return null;
  return aimed.kind === 'loose' || aimed.kind === 'dirt' ? null : aimed.kind;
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
    const { strength } = state.levels;
    const key = strength;
    const quick = key === levelsKey || levelsKey < 0;
    levelsKey = key;
    const activity = activityOf(state);
    if (activity) current = toolFor(activity, strength);
    // Subir de nível troca a ferramenta mesmo sem alvo.
    else if (!quick) current = toolFor('pile', strength);
    view.setTool(current, quick);
  };
}
