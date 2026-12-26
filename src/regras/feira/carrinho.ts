// O carrinho da feira (F26, tópico 187): empurrado, vira com atraso de 0,15 s, desce rampa 15%
// mais rápido, não sobe escada nem mureta, puxa o lixo parado a 6 m e volta chamado com E a >20 m.

import { CART_MOVE } from '#configuracao/feira/carrinho';
import { CART } from '#configuracao/jogador/pontos-de-uso';
import { GROUND_LEVELS, SLOPES, type Slope } from '#configuracao/regioes/espaco-ocupado';
import type { Layout } from '#configuracao/regioes/mapa';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { getNearbyInteraction } from '#regras/jogador/ponto-ao-alcance';
import { nearbyToy } from '#regras/parque/brinquedos';
import type { GameState } from '#regras/partida/estado';
import { getRevivalHint } from '#regras/reabertura/o-que-mostrar-na-mira';
import { dataOf, regionData } from '#regras/regioes/dados-da-regiao';
import { nearbyPortal } from '#regras/regioes/regioes';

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

interface StripZone extends Slope {
  kind: 'ramp' | 'stairs';
  x: number;
  z: number;
  cos: number;
  sin: number;
}

const stripCache = new WeakMap<Layout, StripZone[]>();

function stripsOf(layout: Layout): StripZone[] {
  const cached = stripCache.get(layout);
  if (cached) return cached;
  const list: StripZone[] = [];
  for (const item of layout.items) {
    const slope = SLOPES[item.model];
    if (!slope) continue;
    const kind = item.model === 'edge-ramp' ? 'ramp' : 'stairs';
    list.push({
      ...slope,
      kind,
      x: item.position[0],
      z: item.position[2],
      cos: Math.cos(item.rotationY),
      sin: Math.sin(item.rotationY),
    });
  }
  stripCache.set(layout, list);
  return list;
}

function stripAt(layout: Layout, x: number, z: number): StripZone | null {
  for (const strip of stripsOf(layout)) {
    const dx = x - strip.x;
    const dz = z - strip.z;
    const across = strip.cos * dx - strip.sin * dz;
    const along = strip.sin * dx + strip.cos * dz;
    if (
      Math.abs(across) <= strip.halfWidthMeters &&
      along >= -0.15 &&
      along <= strip.depthMeters + 0.15
    ) {
      return strip;
    }
  }
  return null;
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

/** O carrinho está nas mãos ou estacionado perto da pessoa (para vender na caçamba). */
export const cartNearPlayer = (state: GameState): boolean =>
  cartAvailable(state) && (state.cart.held || distanceTo(state) <= CART.pullMeters);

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

/** A parte da velocidade que sobra empurrando o carrinho (+15% ao descer a rampa). */
export function cartSpeedShare(state: GameState): number {
  if (!state.cart.held) return 1;
  const base =
    CART.speedEmptyShare + (CART.speedFullShare - CART.speedEmptyShare) * cartFill(state);
  const strip = stripAt(dataOf(state).layout, state.player.x, state.player.z);
  if (strip?.kind !== 'ramp') return base;
  const downhill = state.motion.vx * strip.sin + state.motion.vz * strip.cos;
  return downhill > CART_MOVE.rampDownMinSpeed ? base * (1 + CART_MOVE.rampDownBonus) : base;
}

/** Empurrando o carrinho não se sobe escada nem mureta alta: só rampa. */
export function cartBlocksStep(state: GameState, x: number, z: number): boolean {
  if (!state.cart.held) return false;
  const data = dataOf(state);
  const nextY = data.ground.heightAt(x, z);
  if (nextY === null) return true;
  if (nextY - state.player.y > CART_MOVE.maxStepUpMeters) return true;
  const strip = stripAt(data.layout, x, z);
  if (strip?.kind !== 'stairs') return false;
  // Escada não serve para subir com o carrinho: barra qualquer subida por ela.
  return nextY > state.player.y + 1e-4 || state.player.y < GROUND_LEVELS.sidewalkMeters - 0.05;
}

/** O que o E faz com o carrinho agora: pegar, soltar, chamar de longe ou nada. */
export function cartPrompt(state: GameState): 'grab' | 'drop' | 'recall' | null {
  if (!cartAvailable(state)) return null;
  if (state.cart.recallSeconds > 0) return 'recall';
  const busy = getNearbyInteraction(state) !== null;
  if (state.cart.held) return busy || nearbyPortal(state) !== null ? null : 'drop';
  return !busy && distanceTo(state) <= CART.grabMeters ? 'grab' : null;
}

function freeForRecall(state: GameState): boolean {
  if (state.aimTarget >= 0) return false;
  if (getNearbyInteraction(state) !== null || nearbyPortal(state) !== null) return false;
  if (nearbyToy(state) !== null) return false;
  return getRevivalHint(state).kind === 'none';
}

/** Pegar, soltar e chamar o carrinho com o E; e levar ele à frente com atraso de 0,15 s na curva. */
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
  const grab = !cart.held && !station && distanceTo(state) <= CART.grabMeters;
  const drop = cart.held && !station && !gate;
  if (pressed && (grab || drop)) {
    cart.held = !cart.held;
    if (cart.held) cart.yaw = player.yaw;
    cart.usedPress = true;
  }
  recall(state, holdE && !cart.usedPress && !cart.held && freeForRecall(state), dtSeconds);
  if (!cart.held) return;
  const delta = Math.atan2(Math.sin(player.yaw - cart.yaw), Math.cos(player.yaw - cart.yaw));
  const follow = 1 - Math.exp(-dtSeconds / CART_MOVE.turnLagSeconds);
  cart.yaw += delta * follow;
  cart.x = player.x - Math.sin(cart.yaw) * CART.aheadMeters;
  cart.z = player.z - Math.cos(cart.yaw) * CART.aheadMeters;
}

/** E segurado por 1 s, sem alvo e a mais de 20 m do carrinho, traz ele para perto. */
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
