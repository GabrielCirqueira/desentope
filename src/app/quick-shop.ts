// Liga o E aos cartões e as teclas 1 a 8, X e a rodinha à barra de ferramentas.
import { TOOLBAR_SLOTS } from '../config/toolbar';
import type { GariToolId } from '../config/tools';
import type { UPGRADE_IDS } from '../config/upgrades';
import { getNearbyInteraction } from '../sim/interactions';
import { canBuy } from '../sim/upgrades';
import type { Hud } from '../ui/hud/hud';
import { createQuickShop } from '../ui/hud/quick-shop';
import type { Game } from './game';

export function startQuickShop(
  ui: HTMLElement,
  game: Game,
  isPlaying: () => boolean,
  hud: Hud,
  onDenied: () => void,
) {
  /** Compra a melhoria pedida (os cartões do E). */
  const buy = (upgrade: (typeof UPGRADE_IDS)[number]) => {
    if (canBuy(game.state, upgrade)) return game.dispatch({ type: 'buyUpgrade', upgrade });
    hud.deny(upgrade);
    onDenied();
  };
  let lastTool: GariToolId = 'scrubber';
  /** Passa a ferramenta para a mão e lembra a anterior, para o X voltar a ela. */
  const pick = (tool: GariToolId) => {
    const held = game.state.tools.held;
    if (held && held !== 'hands') lastTool = held;
    game.dispatch({ type: 'selectTool', tool });
  };
  const shop = createQuickShop(ui, buy);
  window.addEventListener('keydown', (event) => {
    // H esconde a interface, para gravar vídeo.
    if (event.code === 'KeyH' && !event.repeat && isPlaying()) ui.classList.toggle('photo');
    if (!isPlaying() || event.repeat || game.state.finale.stage !== 'none') return;
    const picked = TOOLBAR_SLOTS[Number(event.key) - 1];
    if (picked) pick(picked.tool);
    if (event.code === 'KeyX') pick(game.state.tools.held === 'hands' ? lastTool : 'hands');
  });
  // A rodinha anda pelas ferramentas que a pessoa tem; as que faltam comprar ficam de fora.
  window.addEventListener(
    'wheel',
    (event) => {
      if (!isPlaying() || event.deltaY === 0) return;
      const owned = TOOLBAR_SLOTS.filter((slot) => (game.state.tools.levels[slot.tool] ?? 0) > 0);
      const at = owned.findIndex((slot) => slot.tool === game.state.tools.held);
      const next = owned[(at + Math.sign(event.deltaY) + owned.length) % owned.length];
      if (next) pick(next.tool);
    },
    { passive: true },
  );
  game.bus.subscribe((event) => {
    if (event.type === 'upgradeBought') shop.celebrate(event.upgrade);
  });
  return {
    /** Chamada depois de cada passo. */
    step(): void {
      // Na banca e na prateleira o E abre as telas delas.
      const near = getNearbyInteraction(game.state);
      const busy = near === 'shop' || near === 'shelf' || game.state.finale.stage !== 'none';
      if (game.input.interact && !busy) shop.setOpen(!shop.isOpen());
      if (!shop.isOpen()) return;
      if (game.input.choose !== 0) shop.move(Math.sign(game.input.choose));
      if (game.input.confirm) shop.buyChosen();
    },
    frame(): void {
      if (!isPlaying()) shop.setOpen(false);
      shop.update(game.state);
      hud.setCardsOpen(shop.isOpen());
    },
  };
}
