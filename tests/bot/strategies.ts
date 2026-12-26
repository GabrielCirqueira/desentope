import { UPGRADE_IDS, type UpgradeId } from '#configuracao/comercio/melhorias';
import { canBuy, getUpgradeCost, upgradeCap } from '#regras/comercio/melhorias';
import type { GameState } from '#regras/partida/estado';

/** Devolve a melhoria a comprar agora, ou null para esperar. */
export type Strategy = (state: GameState) => UpgradeId | null;

/** Uma ida à caçamba, na partida longa do navegador. */
export const TRIP_SECONDS = 14;

/** Junta para a próxima mais barata, como quem segue o aviso da tela. */
export const buyWell: Strategy = (state) => {
  const open = UPGRADE_IDS.filter((id) => state.levels[id] < upgradeCap(state, id));
  open.sort((a, b) => getUpgradeCost(a, state.levels[a]) - getUpgradeCost(b, state.levels[b]));
  const next = open[0];
  return next && canBuy(state, next) ? next : null;
};

/** Compra na hora uma melhoria sorteada entre as que o dinheiro cobre. */
export function buyAtRandom(seed: number): Strategy {
  let value = seed;
  return (state) => {
    const affordable = UPGRADE_IDS.filter((id) => canBuy(state, id));
    // Gerador congruente: mesma semente, mesma partida.
    value = (value * 48_271) % 2_147_483_647;
    return affordable[value % Math.max(affordable.length, 1)] ?? null;
  };
}
