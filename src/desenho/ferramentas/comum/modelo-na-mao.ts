import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import type { ToolViewId } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import type { ToolView } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { toolLevel } from '#regras/ferramentas/comum/gestos';
import type { GameState } from '#regras/partida/estado';
import { isPlanting } from '#regras/reabertura/consertos';

/**
 * O modelo de cada ferramenta na mão. O Escovão é desenhado pela ferramenta de chão (cabeça no
 * piso).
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
  // Empurrando o carrinho, as mãos estão ocupadas.
  if (state.cart.held) return null;
  if (isPrying(state)) return 'crowbar';
  if (isPlanting(state)) return 'shovel';
  if (state.toys.ride) return null;
  const held = state.tools.held;
  const view = held ? VIEW_OF[held] : undefined;
  if (!view) return null;
  if (held === 'hands' && !state.targets[state.aimTarget]) return null;
  return view;
}

/** Põe na mão a ferramenta escolhida na barra. */
export const createHandTool =
  (view: ToolView) =>
  (state: GameState): void => {
    view.setTool(viewFor(state));
    view.setLevel(toolLevel(state));
  };
