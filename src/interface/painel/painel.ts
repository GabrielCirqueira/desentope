import type { UpgradeId } from '#configuracao/comercio/melhorias';
import type { AchievementCode } from '#configuracao/conquistas/conquistas';
import { LAYERS } from '#configuracao/lixo/resistencia';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import '../estilos/painel/painel.css';
import { createFinds } from '#interface/painel/avisos/achados';
import { type Curtain, createCurtain } from '#interface/painel/avisos/cortina';
import { createHints } from '#interface/painel/avisos/dicas';
import { createMilestone } from '#interface/painel/avisos/faixas';
import { createRevivalHud } from '#interface/painel/avisos/reabertura';
import { createToolbar } from '#interface/painel/bolso/barra-de-ferramentas';
import { createPocket } from '#interface/painel/bolso/bolso';
import { createBackpack } from '#interface/painel/bolso/mochila';
import { createSaleToast } from '#interface/painel/bolso/total-da-venda';
import { createShovelGauge } from '#interface/painel/mira/barrinha-da-pa';
import { createCrosshair } from '#interface/painel/mira/mira';
import { createTargetLabel } from '#interface/painel/mira/nome-do-alvo';
import { createCompassArrow } from '#interface/painel/mira/seta-da-cacamba';
import { createRequestArrow } from '#interface/painel/pedidos/seta-do-pedido';
import { createAreaBar } from '#interface/painel/progresso/barra-da-area';
import { createCounter } from '#interface/painel/progresso/contador';
import { createElement } from '#interface/pecas/escrever-no-html';

export interface Hud {
  /** A cortina da troca de região. */
  curtain: Curtain;
  update(state: GameState): void;
  setVisible(visible: boolean): void;
  /** O que as peças mostram por um tempo: venda, raro achado, área limpa. */
  react(event: GameEvent, state: GameState): void;
  achievement(code: AchievementCode, done: number): void;
  warnSlow(): void;
  setHintsEnabled(enabled: boolean): void;
  /** Sem dinheiro para a melhoria pedida. */
  deny(upgrade: UpgradeId): void;
  setCardsOpen(open: boolean): void;
  /** Quanto o contador já subiu no voo do começo, de 0 a 1. */
  setRise(fraction: number): void;
}

export function createHud(parent: HTMLElement): Hud {
  const root = createElement(parent, 'hud');
  const counter = createCounter(root);
  const pocket = createPocket(root);
  const toolbar = createToolbar(root);
  const parts = [
    counter,
    createAreaBar(counter.box),
    createCompassArrow(root),
    createRequestArrow(root),
    pocket,
    createBackpack(root),
    createTargetLabel(root),
    createCrosshair(root),
    toolbar,
  ];
  const gauge = createShovelGauge(root);
  const sale = createSaleToast(root);
  parts.push(gauge, sale);
  const hints = createHints(root);
  const banner = createMilestone(
    root,
    LAYERS.map(({ id }) => id),
  );
  const finds = createFinds(root);
  const revival = createRevivalHud(root);
  const curtain = createCurtain(root);
  let last = performance.now();
  let cards = false;
  return {
    curtain,
    achievement: finds.achievement,
    warnSlow: hints.warnSlow,
    setHintsEnabled: hints.setEnabled,
    setRise: counter.setRise,
    deny: pocket.deny,
    setCardsOpen(open) {
      cards = open;
      pocket.setCardsOpen(open);
      root.classList.toggle('com-cartoes', open);
    },
    react(event, state) {
      sale.react(event);
      if (event.type === 'rareCollected') pocket.gain(event.money);
      if (event.type === 'rakeReleased' && event.money > 0) pocket.gain(event.money);
      if (event.type === 'rareCollected') {
        if (state.region === 'plaza') finds.rare(event.id, state.raresFound.length);
        else {
          const coins = state.revival.coinsFound?.filter(Boolean).length ?? 0;
          finds.rare(event.id, coins, state.areas.length);
        }
      }
      gauge.react(event);
      toolbar.react(event);
      banner.react(event, state);
      revival.react(event, state);
    },
    update(state) {
      for (const part of parts) part.update(state);
      const now = performance.now();
      // Escondida, a interface não gasta o tempo dos avisos; com os cartões abertos, eles esperam.
      const seconds = root.hidden ? 0 : Math.min(1, (now - last) / 1000);
      last = now;
      hints.update(state, seconds);
      banner.update(state, cards ? 0 : seconds);
      finds.update(seconds);
      revival.update(state, seconds);
    },
    setVisible(visible) {
      root.hidden = !visible;
    },
  };
}
