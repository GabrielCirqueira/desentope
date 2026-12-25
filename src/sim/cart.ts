// O carrinho da feira (tópico 187). É um ponto no chão: sem colisão, nenhum canto o prende.
import { CART } from '../config/interactions';
import { getNearbyInteraction } from './interactions';
import { regionData } from './region-data';
import { nearbyPortal } from './regions';
import type { GameState } from './state';
import { getStatsOf } from './stats';

export interface CartState {
  x: number;
  z: number;
  yaw: number;
  /** Nas alças: anda com a pessoa e as mãos ficam ocupadas. */
  held: boolean;
  /** O lixo dentro, por área, como na mochila. */
  load: number[];
  /** Segundos de E segurado sem alvo, longe do carrinho. */
  recallSeconds: number;
  /** O E que pegou ou soltou o carrinho não conta como segurar. */
  usedPress: boolean;
}

export function createCart(layers: number): CartState {
  return {
    x: 0,
    z: 0,
    yaw: 0,
    held: false,
    load: Array.from({ length: layers }, () => 0),
    recallSeconds: 0,
    usedPress: false,
  };
}

export const cartCount = (state: GameState): number =>
  state.cart.load.reduce((sum, count) => sum + count, 0);

export const cartCapacity = (state: GameState): number =>
  CART.backpacks * getStatsOf(state).capacity;

/** Na feira desde o começo; nas outras regiões, depois que a feira estiver limpa. */
export function cartAvailable(state: GameState): boolean {
  if (state.region === 'market') return true;
  return (state.regionProgress.market ?? 0) >= regionData('market').areas.length;
}

const distanceTo = (state: GameState): number =>
  Math.hypot(state.cart.x - state.player.x, state.cart.z - state.player.z);

/** Põe o carrinho ao lado da pessoa, solto (ao chegar numa região ou ao ser chamado). */
export function parkCartAtPlayer(state: GameState): void {
  const { player, cart } = state;
  cart.held = false;
  cart.yaw = player.yaw;
  cart.x = player.x - Math.sin(player.yaw) * CART.aheadMeters;
  cart.z = player.z - Math.cos(player.yaw) * CART.aheadMeters;
}

/** Quanto o carrinho cabe a mais, quando ele puxa o lixo (parado e perto). */
export function cartRoom(state: GameState): number {
  if (!cartAvailable(state) || state.cart.held || distanceTo(state) > CART.pullMeters) return 0;
  return Math.max(0, cartCapacity(state) - cartCount(state));
}

/** Guarda as peças recolhidas: primeiro o carrinho, se ele puxa, e o que sobrar vai à mochila. */
export function storeCollected(
  state: GameState,
  area: number,
  count: number,
  toBackpack: (area: number, count: number) => void,
): void {
  const inCart = Math.min(count, cartRoom(state));
  if (inCart > 0) state.cart.load[area] = (state.cart.load[area] ?? 0) + inCart;
  if (count > inCart) toBackpack(area, count - inCart);
}

/** De 0 (vazio) a 1 (cheio). */
export function cartFill(state: GameState): number {
  return cartCount(state) / Math.max(1, cartCapacity(state));
}

/** A parte da velocidade que sobra empurrando o carrinho. */
export function cartSpeedShare(state: GameState): number {
  if (!state.cart.held) return 1;
  return CART.speedEmptyShare + (CART.speedFullShare - CART.speedEmptyShare) * cartFill(state);
}

/** O que o E faz com o carrinho agora: pegar (está ao alcance), soltar (está nas mãos) ou nada. */
export function cartPrompt(state: GameState): 'grab' | 'drop' | null {
  if (!cartAvailable(state)) return null;
  const busy = getNearbyInteraction(state) !== null;
  if (state.cart.held) return busy || nearbyPortal(state) !== null ? null : 'drop';
  return !busy && distanceTo(state) <= CART.grabMeters ? 'grab' : null;
}

/** Pegar, soltar e chamar o carrinho com o E; e levar ele à frente quando está nas alças. */
export function updateCart(state: GameState, holdE: boolean, dtSeconds: number): void {
  const { cart, player } = state;
  const pressed = holdE && !cart.usedPress && cart.recallSeconds === 0 && !state.revival.held;
  if (!holdE) cart.usedPress = false;
  if (!cartAvailable(state)) {
    cart.held = false;
    return;
  }
  const station = getNearbyInteraction(state) !== null;
  const gate = nearbyPortal(state) !== null;
  // Perto do portão o E é do portão, menos para pegar o carrinho que espera ali.
  const grab = !cart.held && !station && distanceTo(state) <= CART.grabMeters;
  const drop = cart.held && !station && !gate;
  if (pressed && (grab || drop)) {
    cart.held = !cart.held;
    cart.usedPress = true;
  }
  const free = !station && !gate;
  recall(state, holdE && free && !cart.usedPress && !cart.held, dtSeconds);
  if (!cart.held) return;
  cart.yaw = player.yaw;
  cart.x = player.x - Math.sin(player.yaw) * CART.aheadMeters;
  cart.z = player.z - Math.cos(player.yaw) * CART.aheadMeters;
}

/** E segurado por um tempo, sem nada ao alcance e com o carrinho longe, traz ele para perto. */
function recall(state: GameState, holding: boolean, dtSeconds: number): void {
  const { cart } = state;
  if (!holding || distanceTo(state) <= CART.recallMeters) {
    cart.recallSeconds = 0;
    return;
  }
  cart.recallSeconds += dtSeconds;
  if (cart.recallSeconds < CART.recallSeconds) return;
  cart.recallSeconds = 0;
  cart.usedPress = true;
  parkCartAtPlayer(state);
}
