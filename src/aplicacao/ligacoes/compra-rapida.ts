// Liga o E aos cartões e as teclas 1 a 8, X e a rodinha à barra de ferramentas.

import type { Game } from '#aplicacao/ciclo/jogo';
import type { UPGRADE_IDS } from '#configuracao/comercio/melhorias';
import { TOOLBAR_SLOTS } from '#configuracao/ferramentas/comum/barra';
import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { createQuickShop } from '#interface/painel/bolso/compra-rapida';
import type { Hud } from '#interface/painel/painel';
import { canBuy } from '#regras/comercio/melhorias';
import { finaleBusy } from '#regras/partida/estado';

/** Teclas que escondem partes da tela, e a classe que cada uma liga. */
const HIDE_KEYS: Record<string, string> = { KeyH: 'photo', KeyJ: 'sem-pedido' };

export function startQuickShop(
  ui: HTMLElement,
  game: Game,
  isPlaying: () => boolean,
  hud: Hud,
  play: (sound: 'noMoney' | 'cardKey') => void,
) {
  /** Compra a melhoria pedida (os cartões do E). */
  const buy = (upgrade: (typeof UPGRADE_IDS)[number]) => {
    if (canBuy(game.state, upgrade)) return game.dispatch({ type: 'buyUpgrade', upgrade });
    hud.deny(upgrade);
    play('noMoney');
  };
  let lastTool: GariToolId = 'scrubber';
  /** Passa a ferramenta para a mão e lembra a anterior, para o X voltar a ela. */
  const pick = (tool: GariToolId) => {
    const held = game.state.tools.held;
    if (held && held !== 'hands') lastTool = held;
    game.dispatch({ type: 'selectTool', tool });
  };
  const shop = createQuickShop(ui, buy);
  const toggleHidden = (code: string, name: string) => {
    ui.classList.toggle(name);
    if (code === 'KeyJ') play('cardKey');
  };
  window.addEventListener('keydown', (event) => {
    // H esconde a interface, para gravar vídeo; J esconde o cartão do pedido (tópico 174).
    const hide = HIDE_KEYS[event.code];
    if (hide && !event.repeat && isPlaying()) toggleHidden(event.code, hide);
    if (!isPlaying() || event.repeat || finaleBusy(game.state)) return;
    const picked = TOOLBAR_SLOTS[Number(event.key) - 1];
    if (picked) pick(picked.tool);
    if (event.code === 'KeyX') toggleHands();
  });
  /** Anda pelas ferramentas que a pessoa tem; as que faltam comprar ficam de fora. */
  const cycle = (step: number): void => {
    const owned = TOOLBAR_SLOTS.filter((slot) => (game.state.tools.levels[slot.tool] ?? 0) > 0);
    const at = owned.findIndex((slot) => slot.tool === game.state.tools.held);
    const next = owned[(at + step + owned.length) % owned.length];
    if (next) pick(next.tool);
  };
  const toggleHands = (): void => pick(game.state.tools.held === 'hands' ? lastTool : 'hands');
  window.addEventListener(
    'wheel',
    (event) => {
      if (!isPlaying() || event.deltaY === 0) return;
      cycle(Math.sign(event.deltaY));
    },
    { passive: true },
  );
  game.bus.subscribe((event) => {
    if (event.type === 'upgradeBought') shop.celebrate(event.upgrade);
  });
  return {
    /** Chamada depois de cada passo. */
    step(): void {
      const { input } = game;
      const free = isPlaying() && !finaleBusy(game.state);
      if (free && input.tool !== 0) cycle(Math.sign(input.tool));
      // Com os cartões fechados, o botão de comprar alterna entre as mãos e a ferramenta.
      if (free && input.confirm && !shop.isOpen()) toggleHands();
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
