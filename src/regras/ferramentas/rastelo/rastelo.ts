// O rastelo (F02): segurar gruda as folhas nele, soltar manda todas para a mochila de uma vez.

import { GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { TARGET_RULES } from '#configuracao/lixo/tipos-de-alvo';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { pieceValue } from '#regras/comercio/venda';
import { cartRoom, storeCollected } from '#regras/feira/carrinho';
import { atLevel, levelOf, rakeSweeps } from '#regras/ferramentas/comum/marcos-de-nivel';
import { toolTakes } from '#regras/ferramentas/comum/posse-e-troca';
import { applyDamage, type Target } from '#regras/lixo/alvos/alvos';
import { collectNearby, relocate } from '#regras/lixo/alvos/grade-de-alvos';
import { areasToUnlock } from '#regras/lixo/areas/area-presa';
import { addToBackpack, getFreeSpace } from '#regras/lixo/mochila/mochila';
import { pushLoose } from '#regras/lodo/empurrar-soltos';
import { finaleBusy, type GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

/** As folhas presas no rastelo. A área diz o material e o preço, como na mochila. */
export interface RakeLoad {
  pieces: number[];
}

export const createRakeLoad = (): RakeLoad => ({ pieces: [] });

export function rakeCount(state: GameState): number {
  let total = 0;
  for (const count of state.rakeLoad.pieces) total += count ?? 0;
  return total;
}

/** Quantas folhas cabem no rastelo: cresce com o nível. */
export const rakeLimit = (state: GameState): number => rakeLimitAt(state.tools.levels.rake ?? 1);

export function rakeLimitAt(level: number): number {
  const { baseLimit, limitPerLevel } = GESTURES.rake;
  return baseLimit + (level - 1) * limitPerLevel;
}

export const rakeRoom = (state: GameState): number =>
  Math.max(0, rakeLimit(state) - rakeCount(state));

export function addToRake(state: GameState, area: number, count: number): void {
  const { pieces } = state.rakeLoad;
  while (pieces.length <= area) pieces.push(0);
  pieces[area] = (pieces[area] ?? 0) + count;
}

const nearby: number[] = [];

/** Onde o rastelo toca o chão: um passo à frente da pessoa. */
function headOf(state: GameState): { x: number; z: number } {
  const { x, z, yaw } = state.player;
  head.x = x - Math.sin(yaw) * GESTURES.rake.headMeters;
  head.z = z - Math.cos(yaw) * GESTURES.rake.headMeters;
  return head;
}
const head = { x: 0, z: 0 };

/** Gruda no rastelo o solto que está debaixo dos dentes. */
function take(state: GameState, target: Target, events: GameEvent[]): void {
  const { capacity, reachMeters } = getStatsOf(state);
  applyDamage(state, target.index, { strength: 0, capacity, reachMeters }, events);
}

/** Nível 10: a folha anda até os dentes, girando em volta deles. */
function whirl(state: GameState, target: Target, dt: number): void {
  const { x, z } = head;
  const { pullMetersPerSecond, swirlShare } = MILESTONES.rake;
  const dx = x - target.x;
  const dz = z - target.z;
  const step = (pullMetersPerSecond * dt) / (Math.hypot(dx, dz) || 1);
  pushLoose(
    state,
    target,
    target.x + (dx - dz * swirlShare) * step,
    target.z + (dz + dx * swirlShare) * step,
  );
}

/** Folha solta por onde o rastelo passa também gruda; de mais longe, vem até ele. */
function sweepLoose(state: GameState, dt: number, events: GameEvent[]): void {
  const { x, z } = headOf(state);
  const level = levelOf(state, 'rake');
  const pull = atLevel(MILESTONES.rake.pullMeters, level);
  collectNearby(state.targets, x, z, nearby);
  for (const index of nearby) {
    if (rakeRoom(state) === 0) return;
    const target = state.targets[index];
    if (!target || target.piecesLeft === 0 || !rakeSweeps(level, target)) continue;
    const meters = Math.hypot(target.x - x, target.z - z);
    if (meters <= GESTURES.rake.sweepMeters) take(state, target, events);
    else if (meters <= pull) whirl(state, target, dt);
  }
}

/** Põe uma folha de volta no chão, num solto da mesma área que já tinha sido catado. */
function dropAt(state: GameState, target: Target, turn: number): void {
  const { x, z } = headOf(state);
  const { goldenAngleRadians, spillMeters } = GESTURES.rake;
  const angle = turn * goldenAngleRadians;
  const radius = spillMeters * Math.sqrt((turn % 12) / 12);
  const [fromX, fromZ] = [target.x, target.z];
  const toX = x + Math.cos(angle) * radius;
  const toZ = z + Math.sin(angle) * radius;
  const y = dataOf(state).ground.heightAt(toX, toZ);
  // Fora do chão (parede, borda), cai aos pés da pessoa.
  target.x = y === null ? state.player.x : toX;
  target.z = y === null ? state.player.z : toZ;
  target.y = y ?? state.player.y;
  target.piecesLeft = 1;
  relocate(state.targets, target, fromX, fromZ);
  const area = state.areas[target.area];
  if (!area) return;
  area.targetsLeft += 1;
  area.piecesLeft += TARGET_RULES.loose.weight;
}

/**
 * O que não cabe na mochila cai no chão, solto. Área já dada por pronta não volta a ficar suja, e
 * sem solto catado para reaproveitar a folha não tem onde cair: nos dois casos ela fica no rastelo.
 */
function spill(state: GameState, area: number, count: number): number {
  if (state.areas[area]?.done !== false) return 0;
  let dropped = 0;
  for (const target of state.targets) {
    if (dropped === count) break;
    if (target.kind !== 'loose' || target.area !== area || target.piecesLeft > 0) continue;
    dropAt(state, target, dropped);
    dropped += 1;
  }
  return dropped;
}

/** Nível 20: ao soltar com um monte na mira, ele vem inteiro, até onde a mochila aguenta. */
function takeAimedPile(state: GameState, events: GameEvent[]): number {
  const target = state.targets[state.aimTarget];
  const area = dataOf(state).areas[target?.area ?? -1];
  if (state.tools.held !== 'rake' || levelOf(state, 'rake') < MILESTONES.rake.wholeAt) return 0;
  if (target?.kind !== 'pile' || !area || !toolTakes('rake', target)) return 0;
  if (areasToUnlock(state, target) > 0) return 0;
  const { capacity, reachMeters } = getStatsOf(state);
  const strength = target.piecesLeft * area.resistance * TARGET_RULES.pile.resistanceFactor;
  const power = { strength, capacity, reachMeters, direct: true };
  const taken = applyDamage(state, target.index, power, events);
  target.damage = 0;
  return taken;
}

/** Soltou: o que cabe vai para a mochila (ou o carrinho) e o resto cai. */
export function releaseRake(state: GameState, events: GameEvent[]): void {
  if (rakeCount(state) === 0) return;
  const full = rakeRoom(state) === 0;
  const { capacity } = getStatsOf(state);
  let stored = 0;
  let spilled = 0;
  let bonus = 0;
  for (const [area, count] of state.rakeLoad.pieces.entries()) {
    const fits = Math.min(count, getFreeSpace(state, capacity) + cartRoom(state));
    if (fits > 0) storeCollected(state, area, fits, (to, some) => addToBackpack(state, to, some));
    stored += fits;
    if (full) bonus += fits * pieceValue(state, area) * GESTURES.rake.fullBonus;
    const fell = spill(state, area, count - fits);
    spilled += fell;
    state.rakeLoad.pieces[area] = count - fits - fell;
  }
  stored += takeAimedPile(state, events);
  if (stored + spilled === 0) return;
  // Rastelo cheio paga mais por folha: a diferença entra na hora.
  const money = Math.round(bonus);
  state.money += money;
  events.push({ type: 'rakeReleased', stored, spilled, money });
  if (spilled > 0) events.push({ type: 'backpackFull' });
}

/** A cada passo: segurando com o rastelo, varre o que está solto; senão, entrega a carga. */
export function updateRake(
  state: GameState,
  held: boolean,
  dtSeconds: number,
  events: GameEvent[],
): void {
  if (held && state.tools.held === 'rake' && !finaleBusy(state))
    sweepLoose(state, dtSeconds, events);
  else releaseRake(state, events);
}
