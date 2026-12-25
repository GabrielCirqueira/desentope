import type { ToolViewId } from '../config/tool-feel';
import type { GariToolId } from '../config/tools';
import type { GameState } from '../sim/state';
import type { ToolView } from './tool-view';

/**
 * O modelo de cada ferramenta na mão. O Escovão é desenhado pela ferramenta de chão (cabeça no
 * piso), e o machado e a marreta ainda não têm modelo ligado (tópicos 153 e 155).
 */
const VIEW_OF: Partial<Record<GariToolId, ToolViewId>> = {
  hands: 'hand',
  rake: 'rake',
  grabber: 'grabber',
  shovel: 'shovel',
  hook: 'hook',
  hose: 'hose',
  axe: 'axe',
  sledgehammer: 'sledgehammer',
};

/** Segurando E na porta de uma loja fechada: o pé de cabra toma o lugar da ferramenta. */
export const isPrying = (state: GameState): boolean =>
  state.revival.holdKind === 'shop' && state.revival.held;

/** Só a ferramenta da mão existe na cena. As luvas só aparecem quando há algo à vista. */
function viewFor(state: GameState): ToolViewId | null {
  if (isPrying(state)) return 'crowbar';
  const held = state.tools.held;
  const view = held ? VIEW_OF[held] : undefined;
  if (!view) return null;
  if (held === 'hands' && !state.targets[state.aimTarget]) return null;
  return view;
}

/**
 * Põe na mão a ferramenta escolhida na barra. Devolve se há algo para desenhar: sem ferramenta
 * (ou com o Escovão, que tem desenho próprio) a tela fica limpa.
 */
export function createHandTool(view: ToolView): (state: GameState) => boolean {
  return (state) => {
    const id = viewFor(state);
    if (id) view.setTool(id, true);
    return id !== null;
  };
}
