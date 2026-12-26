import { TOOLBAR, TOOLBAR_SLOTS } from '#configuracao/ferramentas/comum/barra';
import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { HUD } from '#configuracao/painel/painel';
import type { RegionId } from '#configuracao/regioes/regioes';
import { createElement } from '#interface/pecas/escrever-no-html';
import { createKey } from '#interface/pecas/tecla';
import { cartPrompt } from '#regras/feira/carrinho';
import { rakeCount, rakeRoom } from '#regras/ferramentas/rastelo/rastelo';
import { getNearbyInteraction } from '#regras/jogador/ponto-ao-alcance';
import { getTargetHint } from '#regras/lixo/alvos/alvo-na-mira';
import { nearbyToy } from '#regras/parque/brinquedos';
import type { GameState } from '#regras/partida/estado';
import { getRevivalHint, type RevivalHint } from '#regras/reabertura/o-que-mostrar-na-mira';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { type TextKey, t } from '../../../locales/index';

interface Action {
  /** A tecla desenhada; sem ela, é um aviso. */
  key: TextKey | null;
  text: string;
  /** A tecla escrita direto (a do espaço da ferramenta). */
  slotKey?: string;
  /** O desenho da ferramenta de que se fala. */
  icon?: string | null;
  /** Com cadeado: ainda não dá. */
  locked?: boolean;
  /** Muda a todo instante: aparece na hora, sem esperar a mira firmar. */
  live?: boolean;
}

const money = (value: number): string => `$${value.toLocaleString('pt-BR')}`;

function gateAction(
  hint: {
    to: RegionId;
    stage: 'locked' | 'need' | 'ready' | 'enter';
    price: number;
    missing: number;
  },
  state: GameState,
): Action {
  const name = t(`region.${hint.to}`);
  if (hint.stage === 'locked')
    return { key: null, text: t('target.gateLocked', { name, count: hint.missing }) };
  if (hint.stage === 'need') {
    return {
      key: null,
      text: t('target.gateNeed', { price: money(Math.max(0, hint.price - state.money)) }),
    };
  }
  if (hint.stage === 'ready')
    return { key: 'key.interact', text: t('target.gateReady', { price: money(hint.price) }) };
  return { key: 'key.interact', text: t('target.gateEnter', { name }) };
}

function repairAction(state: GameState, hint: Extract<RevivalHint, { kind: 'repair' }>): Action {
  const rules = dataOf(state).repairs[hint.index];
  const name = t((rules?.nameKey ?? 'repair.bench') as TextKey);
  const compost = rules?.plant === true && state.region === 'park';
  const price = compost ? t('target.compostUnits', { count: hint.price }) : money(hint.price);
  const kind = rules?.plant ? 'plant' : rules?.assemble ? 'assemble' : 'repair';
  if (hint.stage === 'dirty') return { key: null, text: t('target.repairDirty') };
  if (hint.stage === 'need') return { key: null, text: t(`target.${kind}Need`, { name, price }) };
  return { key: 'key.interact', text: t(`target.${kind}Ready`, { name, price }) };
}

/** Conserto, porta de loja e pedido de morador (lote 9). */
function revivalAction(state: GameState): Action | null {
  const hint = getRevivalHint(state);
  if (hint.kind === 'accept') return { key: 'key.interact', text: t('target.accept') };
  if (hint.kind === 'repair') return repairAction(state, hint);
  if (hint.kind === 'shop') {
    const name = t((dataOf(state).shops[hint.index]?.nameKey ?? 'shop.bakery') as TextKey);
    const price = money(hint.price);
    if (hint.stage === 'closed') return { key: null, text: t('target.shopClosed', { name }) };
    if (hint.stage === 'need') return { key: null, text: t('target.shopNeed', { name, price }) };
    return { key: 'key.interact', text: t('target.shopReady', { name, price }) };
  }
  if (hint.kind === 'gate') return gateAction(hint, state);
  return null;
}

/** O tampão e o ralo do final são só da praça (tópico 186): `undefined` quando o final não manda. */
function finaleAction(state: GameState): Action | null | undefined {
  if (state.region !== 'plaza') return undefined;
  if (state.finale.stage === 'plug') return { key: 'key.click', text: t('target.plug') };
  return state.finale.stage === 'draining' ? null : undefined;
}

/** Quantas folhas estão no rastelo, enquanto ele junta. */
function rakeAction(state: GameState): Action | null {
  const count = rakeCount(state);
  if (count === 0) return null;
  const key = rakeRoom(state) === 0 ? 'target.rakeFull' : 'target.rakeLoad';
  return { key: null, text: t(key, { count }), live: true };
}

/** Qual ferramenta tira o alvo: a tecla dela, se já é da pessoa, ou onde se compra. */
function toolAction(need: GariToolId, owned: boolean): Action {
  const slot = TOOLBAR_SLOTS.find(({ tool }) => tool === need);
  const icon = need === 'hands' ? TOOLBAR.handsIcon : (slot?.icon ?? null);
  if (!owned) return { key: null, text: t('target.atShop'), icon, locked: true };
  const slotKey = need === 'hands' ? TOOLBAR.handsKey : (slot?.key ?? '');
  return { key: null, slotKey, text: t(`tool.${need}` as TextKey), icon };
}

/** O que dizer do alvo mirado; `undefined` sem alvo. */
function targetAction(state: GameState): Action | null | undefined {
  const hint = getTargetHint(state);
  if (hint.kind === 'use') {
    const use = t(`target.use.${hint.target}`);
    const text = hint.washed ? `${use} · ${t('target.washed')}` : use;
    return { key: 'key.click', text };
  }
  if (hint.kind === 'wash')
    return hint.done
      ? { key: null, text: t('target.washed') }
      : { key: 'key.click', text: t('target.wash') };
  if (hint.kind === 'wrong') {
    return toolAction(hint.need, hint.owned);
  }
  if (hint.kind === 'far') return { key: null, text: t('target.far') };
  if (hint.kind === 'areaLocked') {
    const text = t(hint.missing === 1 ? 'target.areaLockedOne' : 'target.areaLocked', {
      count: hint.missing,
    });
    return { key: null, text, locked: true };
  }
  if (hint.kind === 'locked') return { key: null, text: t('target.locked', { count: hint.left }) };
  // A mochila cheia já diz CHEIA na plaquinha dela.
  if (hint.kind === 'full') return null;
  return undefined;
}

function pickAction(state: GameState): Action | null {
  const finale = finaleAction(state);
  if (finale !== undefined) return finale;
  const rake = rakeAction(state);
  if (rake) return rake;
  const target = targetAction(state);
  if (target !== undefined) return target;
  const revival = revivalAction(state);
  if (revival) return revival;
  const cart = cartPrompt(state);
  if (cart) {
    const key =
      cart === 'grab'
        ? 'target.cartGrab'
        : cart === 'drop'
          ? 'target.cartDrop'
          : 'target.cartRecall';
    return { key: 'key.interact', text: t(key), live: cart === 'recall' };
  }
  const toy = nearbyToy(state);
  if (toy) return { key: 'key.interact', text: t(`target.toy.${toy}` as TextKey) };
  const nearby = getNearbyInteraction(state);
  if (nearby === 'shop') return { key: 'key.interact', text: t('target.shop') };
  if (nearby === 'shelf') return { key: 'key.interact', text: t('target.shelf') };
  return null;
}

/** Embaixo da mira: a tecla e o que ela faz. */
export function createTargetLabel(parent: HTMLElement) {
  const box = createElement(parent, 'acao');
  const keycap = createElement(box, 'acao-tecla', 'span');
  const lock = createElement(box, 'acao-cadeado', 'img') as HTMLImageElement;
  lock.src = 'icons/ui-lock.svg';
  lock.alt = '';
  const icon = createElement(box, 'acao-icone', 'img') as HTMLImageElement;
  icon.alt = '';
  const label = createElement(box, '', 'span');
  box.hidden = true;
  /** Escreve a faixa inteira: a tecla, o cadeado, o desenho e o texto. */
  function draw(action: Action): void {
    keycap.hidden = !action.key && !action.slotKey;
    keycap.replaceChildren();
    if (action.key) createKey(keycap, action.key);
    if (action.slotKey) createElement(keycap, 'tecla', 'span').textContent = action.slotKey;
    lock.hidden = !action.locked;
    icon.hidden = !action.icon;
    if (action.icon) icon.src = `${TOOLBAR.iconFolder}/${action.icon}.webp`;
    label.textContent = action.text;
    box.classList.toggle('aviso', !action.key && !action.slotKey);
  }

  let shown = '';
  let since = 0;
  return {
    update(state: GameState): void {
      const action = pickAction(state);
      const next = action ? `${action.key}|${action.icon}|${action.text}` : '';
      const now = performance.now() / 1000;
      if (next !== shown) {
        shown = next;
        since = now;
        box.hidden = true;
        if (!action) return;
        draw(action);
      }
      // Só entra depois de um instante no mesmo alvo, para não piscar ao passar por cima.
      if (action) box.hidden = !action.live && now - since < HUD.actionDelaySeconds;
    },
  };
}
