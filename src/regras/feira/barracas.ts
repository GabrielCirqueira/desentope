// As barracas da feira (tópico 188): cada uma montada ajuda em algo, em qualquer região.
import { SLOT_ACTIONS, STALL_PERK } from '#configuracao/regioes/regioes';
import type { GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';

/** Quais conserto/montagem da feira estão feitos, esteja a pessoa onde estiver. */
function marketDone(state: GameState): readonly boolean[] {
  const revival = state.region === 'market' ? state.revival : state.regionSlots.market?.revival;
  return revival?.repaired ?? [];
}

/** Quanto o material paga a mais por causa das barracas de fruta e de peixe montadas. */
export function sellFactor(state: GameState, material: string): number {
  const done = marketDone(state);
  let factor = 1;
  for (const [index, rules] of regionData('market').repairs.entries()) {
    const perk = SLOT_ACTIONS[rules.slotId ?? '']?.perk;
    if (done[index] === true && perk?.kind === 'sell' && perk.materials.includes(material)) {
      factor += STALL_PERK.sellBonusShare;
    }
  }
  return factor;
}

/** Quanto se anda mais depressa por causa das barracas de pastel montadas. */
export function walkFactor(state: GameState): number {
  const done = marketDone(state);
  let factor = 1;
  for (const [index, rules] of regionData('market').repairs.entries()) {
    const perk = SLOT_ACTIONS[rules.slotId ?? '']?.perk;
    if (done[index] === true && perk?.kind === 'walk') factor += STALL_PERK.walkBonusShare;
  }
  return factor;
}
