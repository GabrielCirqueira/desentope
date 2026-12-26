import { TOOLBAR, TOOLBAR_SLOTS } from '#configuracao/ferramentas/comum/barra';
import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { toolTakes } from '#regras/ferramentas/comum/posse-e-troca';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/painel/barra-de-ferramentas.css';
import { createElement } from '#interface/pecas/escrever-no-html';

/** O estado do espaço: na mão, pede (o alvo mirado precisa dela), tem ou falta comprar. */
function slotClass(state: GameState, tool: GariToolId, aimed: Target | undefined): string {
  if (state.tools.held === tool) return 'espaco na-mao';
  const has = tool === 'hands' || (state.tools.levels[tool] ?? 0) > 0;
  if (!has) return 'espaco falta';
  return aimed && toolTakes(tool, aimed) ? 'espaco pede' : 'espaco';
}

/** Embaixo, no centro: as mãos, uma divisória e os 8 espaços de ferramenta. */
export function createToolbar(parent: HTMLElement) {
  const bar = createElement(parent, 'ferramentas');
  const name = createElement(parent, 'nome-ferramenta');
  const slots = new Map<GariToolId, HTMLElement>();
  const add = (tool: GariToolId, key: string, icon: string | null): void => {
    const slot = createElement(bar, 'espaco vazio');
    const label = document.createElement('u');
    label.textContent = key;
    slot.append(label);
    if (icon) {
      const image = document.createElement('img');
      image.src = `${TOOLBAR.iconFolder}/${icon}.webp`;
      image.alt = '';
      slot.append(image);
    }
    slots.set(tool, slot);
  };
  add('hands', TOOLBAR.handsKey, TOOLBAR.handsIcon);
  bar.append(document.createElement('hr'));
  for (const slot of TOOLBAR_SLOTS) add(slot.tool, slot.key, slot.icon);
  for (const key of ['pad.lb', 'pad.rb'] as const)
    createElement(
      bar,
      `tecla on-pad ${key === 'pad.lb' ? 'antes' : 'depois'}`,
      'span',
    ).textContent = t(key);
  let shown: GariToolId | null | undefined;
  let hideAt = 0;
  let shaking: GariToolId | null = null;
  let shakeUntil = 0;
  return {
    /** Clicou com a ferramenta errada: o espaço da certa balança. */
    react(event: GameEvent): void {
      if (event.type !== 'wrongTool') return;
      shaking = event.need;
      shakeUntil = performance.now() + TOOLBAR.shakeSeconds * 1000;
    },
    update(state: GameState): void {
      const aimed = state.targets[state.aimTarget];
      for (const [tool, element] of slots) {
        const shake = tool === shaking && performance.now() < shakeUntil;
        const next = slotClass(state, tool, aimed) + (shake ? ' balanca' : '');
        if (element.className !== next) element.className = next;
      }
      if (state.tools.held !== shown) {
        shown = state.tools.held;
        hideAt = performance.now() + TOOLBAR.nameSeconds * 1000;
        name.textContent = shown ? t(`tool.${shown}` as TextKey) : '';
      }
      name.hidden = performance.now() > hideAt;
    },
  };
}
