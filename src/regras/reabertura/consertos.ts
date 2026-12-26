import { RESIDENTS } from '#configuracao/moradores/moradores';
import { TOYS } from '#configuracao/parque/brinquedos';
import { PLANTING } from '#configuracao/parque/plantio';
import { COMPOST } from '#configuracao/parque/rega';
import { REPAIR } from '#configuracao/reabertura/consertos';
import { PERKS } from '#configuracao/reabertura/lojas';
import type { Target } from '#regras/lixo/alvos/alvos';
import { hasSludgeAt } from '#regras/lodo/lodo';
import { residentPose } from '#regras/moradores/moradores';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { hasPerk } from '#regras/reabertura/vantagens-das-lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export type RepairStage = 'dirty' | 'ready' | 'done';

/** Sem lodo nem monte no raio em volta do ponto. */
export function isCleanAround(
  state: GameState,
  x: number,
  z: number,
  radius: number,
  counts: (target: Target) => boolean = () => true,
): boolean {
  for (const target of state.targets) {
    if (target.piecesLeft <= 0 || target.kind === 'loose' || !counts(target)) continue;
    if (Math.hypot(target.x - x, target.z - z) <= radius + 0.6) return false;
  }
  const step = radius / 2;
  for (let dx = -radius; dx <= radius; dx += step) {
    for (let dz = -radius; dz <= radius; dz += step) {
      if (Math.hypot(dx, dz) > radius) continue;
      if (hasSludgeAt(state.sludge, x + dx, z + dz)) return false;
    }
  }
  return true;
}

/**
 * Na praça o conserto `i` é o da área `i`: lixo de uma área seguinte (o concreto travado) e mancha,
 * que só sai com a mangueira, não seguram o banco do começo.
 */
function countsFor(state: GameState, index: number): (target: Target) => boolean {
  if (state.region !== 'plaza') return () => true;
  return (target) => target.area <= index && target.kind !== 'dirt';
}

export function repairStage(state: GameState, index: number): RepairStage {
  const rules = dataOf(state).repairs[index];
  if (!rules || state.revival.repaired[index]) return 'done';
  return isCleanAround(state, rules.x, rules.z, REPAIR.cleanRadiusMeters, countsFor(state, index))
    ? 'ready'
    : 'dirty';
}

/** A muda do parque custa adubo, e não dinheiro. */
export const paysCompost = (state: GameState, index: number): boolean =>
  state.region === 'park' && dataOf(state).repairs[index]?.plant === true;

export const compostOf = (state: GameState): number => state.revival.compost ?? 0;

/** Guarda adubo quando uma peça de folha ou lama é vendida no parque. */
export function earnCompost(state: GameState, areaIndex: number): void {
  if (state.region !== 'park') return;
  const material = dataOf(state).areas[areaIndex]?.id;
  if (!material || !(COMPOST.materials as readonly string[]).includes(material)) return;
  state.revival.compost = compostOf(state) + 1;
}

/** Quanto custa (em dólares ou, para as mudas do parque, em adubo) e se a pessoa tem. */
export const canPay = (state: GameState, index: number): boolean =>
  (paysCompost(state, index) ? compostOf(state) : state.money) >= repairPrice(state, index);

export function repairPrice(state: GameState, index: number): number {
  const base = dataOf(state).repairs[index]?.priceDollars ?? 0;
  if (paysCompost(state, index)) return Math.ceil(base / COMPOST.dollarsPerUnit);
  return Math.round(hasPerk(state, 'cheapRepairs') ? base * (1 - PERKS.repairDiscount) : base);
}

/** O conserto ao alcance, ou -1. */
export function nearbyRepair(state: GameState): number {
  const { player } = state;
  return dataOf(state).repairs.findIndex(
    (rules, index) =>
      !state.revival.repaired[index] &&
      Math.hypot(player.x - rules.x, player.z - rules.z) <= REPAIR.reachMeters,
  );
}

/** Paga e conserta. Devolve false se não dá: sujo, sem dinheiro ou já feito. */
export function finishRepair(state: GameState, index: number, events: GameEvent[]): boolean {
  if (repairStage(state, index) !== 'ready') return false;
  const price = repairPrice(state, index);
  if (!canPay(state, index)) return false;
  if (paysCompost(state, index)) state.revival.compost = compostOf(state) - price;
  else state.money -= price;
  state.revival.repaired[index] = true;
  const tip = paysCompost(state, index) ? 0 : residentTip(state, index, price);
  state.money += tip;
  events.push({ type: 'repairDone', index, tip, kind: repairKind(state, index) });
  return true;
}

/** Quanto o E precisa ficar segurado neste conserto: plantar é mais rápido. */
export const holdSecondsOf = (state: GameState, index: number): number =>
  dataOf(state).repairs[index]?.plant === true ? PLANTING.holdSeconds : REPAIR.holdSeconds;

/** A pessoa está plantando agora (E segurado numa cova pronta). */
export const isPlanting = (state: GameState): boolean =>
  state.revival.holdKind === 'repair' &&
  state.revival.holdSeconds > 0 &&
  dataOf(state).repairs[state.revival.holdIndex]?.plant === true;

/** O que foi feito, para o som: consertar, montar barraca, plantar ou erguer um brinquedo. */
function repairKind(state: GameState, index: number): 'repair' | 'stall' | 'plant' | 'toy' {
  const rule = dataOf(state).repairs[index];
  if (rule?.plant) return 'plant';
  if (rule?.slotId && (TOYS.slotIds as readonly string[]).includes(rule.slotId)) return 'toy';
  return rule?.assemble ? 'stall' : 'repair';
}

/** A caixinha: com algum morador por perto, parte do preço volta (só nos consertos pagos em dinheiro). */
function residentTip(state: GameState, index: number, price: number): number {
  const rules = dataOf(state).repairs[index];
  if (!rules) return 0;
  const watched = RESIDENTS.some((resident) => {
    const pose = residentPose(state, resident.id);
    return (
      pose !== null && Math.hypot(pose.x - rules.x, pose.z - rules.z) <= REPAIR.residentThanksMeters
    );
  });
  return watched ? Math.round(price * REPAIR.refundShare) : 0;
}
