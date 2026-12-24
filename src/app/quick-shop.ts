// Liga o E e as teclas 1 a 4 aos cartões.
import { UPGRADE_IDS } from '../config/upgrades';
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
  /** As teclas 1 a 4 compram direto, com os cartões abertos ou não. */
  const buy = (upgrade: (typeof UPGRADE_IDS)[number]) => {
    if (canBuy(game.state, upgrade)) return game.dispatch({ type: 'buyUpgrade', upgrade });
    hud.deny(upgrade);
    onDenied();
  };
  const shop = createQuickShop(ui, buy);
  window.addEventListener('keydown', (event) => {
    // H esconde a interface, para gravar vídeo.
    if (event.code === 'KeyH' && !event.repeat && isPlaying()) ui.classList.toggle('photo');
    if (!isPlaying() || event.repeat || game.state.finale.stage !== 'none') return;
    const upgrade = UPGRADE_IDS[Number(event.key) - 1];
    if (upgrade) buy(upgrade);
  });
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
