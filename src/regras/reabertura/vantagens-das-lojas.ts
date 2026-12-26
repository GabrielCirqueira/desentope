import { PERKS, type PerkId } from '#configuracao/reabertura/lojas';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

/** A loja que dá a vantagem está aberta? */
export function hasPerk(state: GameState, perk: PerkId): boolean {
  return dataOf(state).shops.some(
    (shop, index) => shop.perk === perk && state.revival.shopOpen[index] === true,
  );
}

/** Os multiplicadores das lojas abertas, para `getStats`. Sem loja aberta, tudo 1. */
export interface PerkFactors {
  pace: number;
  capacity: number;
  strength: number;
  fullLoadBonus: number;
}

export const NO_PERKS: PerkFactors = { pace: 1, capacity: 1, strength: 1, fullLoadBonus: 0 };

export function perkFactors(state: GameState): PerkFactors {
  return {
    pace: hasPerk(state, 'pace') ? PERKS.paceFactor : 1,
    capacity: hasPerk(state, 'backpack') ? PERKS.backpackFactor : 1,
    strength: hasPerk(state, 'strength') ? PERKS.strengthFactor : 1,
    fullLoadBonus: hasPerk(state, 'fullLoad') ? PERKS.fullLoadBonus : 0,
  };
}
