import { GESTURES, HANDS } from '#configuracao/ferramentas/comum/ferramentas';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { AREA_TOTALS } from '#configuracao/lixo/areas-da-praca';
import { LAYERS } from '#configuracao/lixo/resistencia';
import { TARGET_RULES } from '#configuracao/lixo/tipos-de-alvo';
import { TIMING } from '#configuracao/partida/passo-fixo';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { comboStep, gesturePower } from '#regras/ferramentas/comum/gestos';
import { atLevel, levelOf } from '#regras/ferramentas/comum/marcos-de-nivel';
import { autoEmpty, runCrack, splashNeighbors } from '#regras/ferramentas/comum/niveis-altos';
import { canBeWashed, neededTool, toolTakes } from '#regras/ferramentas/comum/posse-e-troca';
import { updateHook, yanked } from '#regras/ferramentas/gancho/gancho';
import { isSwingTool, resetSwing, updateSwing } from '#regras/ferramentas/golpe/golpe';
import { applyWash } from '#regras/ferramentas/mangueira/lavar';
import { updateShovel } from '#regras/ferramentas/pa/pa';
import { grabLoose, useHands } from '#regras/ferramentas/pegador/catar';
import { applyDamage, type Power, type Target } from '#regras/lixo/alvos/alvos';
import { useTarget } from '#regras/lixo/alvos/regra-por-tipo';
import { areasToUnlock } from '#regras/lixo/areas/area-presa';
import { pickUp } from '#regras/lixo/mochila/recolher-punhado';
import { bigTotal } from '#regras/objetos-grandes/objetos-grandes';
import { finaleBusy, type GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { collectRareInReach, getVisibleRareItems } from '#regras/raros/raros';
import { dataOf } from '#regras/regioes/dados-da-regiao';

const takenByArea: number[] = [];

/**
 * Ponte para o resto do jogo, que ainda fala em camadas: cada acontecimento dos alvos vira o
 * antigo da área correspondente (a área é a camada de mesmo número). Quem lê o evento antigo
 * (som, conquistas, tela de área limpa, dicas) segue funcionando. Um punhado catado de uma vez
 * vira um evento só por área, para a tela não tremer uma vez por peça.
 * TODO(tópicos 55, 58 e 59): cada um passa a ouvir os eventos novos, e a ponte sai.
 */
function bridge(state: GameState, from: number, events: GameEvent[], toBackpack: boolean): void {
  const end = events.length;
  let hit = -1;
  takenByArea.length = 0;
  for (let i = from; i < end; i++) {
    const event = events[i];
    if (event?.type === 'pieceTaken') {
      takenByArea[event.area] = (takenByArea[event.area] ?? 0) + event.count;
    }
    if (event?.type === 'targetHit') hit = state.targets[event.target]?.area ?? -1;
  }
  let took = false;
  for (const [area, count] of takenByArea.entries()) {
    if (!count) continue;
    took = true;
    events.push({ type: 'pieceRemoved', layerIndex: area, count, toBackpack });
  }
  if (!took && hit >= 0) events.push({ type: 'pieceHit', layerIndex: hit });
}

/**
 * Os campos antigos seguem a área em que a pessoa mexeu por último. `piecesLeft` guarda a mesma
 * fração que falta da área, nas peças da camada de mesmo número, para a barra, os raros e a
 * música seguirem coerentes até os tópicos que os refazem.
 */
export function followFocus(state: GameState, area: number, damage: number): void {
  const left = state.areas[area]?.piecesLeft ?? 0;
  const layerPieces = LAYERS[area]?.pieces ?? 0;
  state.layerIndex = area;
  state.piecesLeft = left === 0 ? 0 : Math.ceil((left / (AREA_TOTALS[area] ?? 1)) * layerPieces);
  state.damage = damage;
}

/** Usa um alvo uma vez, como o botão faria: o deslize cata os soltos por onde passa. */
export function useTargetOnce(state: GameState, target: Target, events: GameEvent[]): void {
  useOnce(state, target, events);
}

const powerOf = (state: GameState): Power => {
  const { strength, capacity, reachMeters } = getStatsOf(state);
  return gesturePower(state, { strength, capacity, reachMeters });
};

/** A ferramenta de chão passou no alvo: o solto é catado, a mancha gasta o tempo deste passo. */
export function useByTool(
  state: GameState,
  target: Target,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const power = powerOf(state);
  const from = events.length;
  if (target.kind === 'dirt') {
    const amount = power.strength * getStatsOf(state).pullsPerSecond * dtSeconds;
    applyWash(state, target.index, power, events, amount);
  } else if (target.kind === 'pile') applyDamage(state, target.index, power, events);
  else pickUp(state, target.index, power, events);
  if (events.length === from) return;
  bridge(state, from, events, TARGET_RULES[target.kind].usesBackpack);
  followFocus(state, target.area, target.damage);
}

interface Pull {
  /** Quantas vezes a força de uma puxada comum. */
  factor?: number;
  /** A força mínima, seja qual for a da pessoa. */
  least?: number;
  /** As peças vão direto para a caçamba, vendidas. */
  toDumpster?: boolean;
}
const PLAIN: Pull = {};

/** Uma puxada no alvo, com a ferramenta da mão. */
export function useOnce(
  state: GameState,
  target: Target | undefined,
  events: GameEvent[],
  { factor = 1, least = 0, toDumpster = false }: Pull = PLAIN,
): void {
  const power = powerOf(state);
  power.strength = Math.max(power.strength * factor, least);
  power.toDumpster = toDumpster;
  const from = events.length;
  // Um raro à vista e ao alcance vem primeiro: o mesmo clique o recolhe, sem usar a mochila.
  if (collectRareInReach(state, events)) {
    bridge(state, from, events, false);
    return;
  }
  // Ferramenta errada não tira nada: o jogo avisa, e a mira ensina qual pegar.
  if (target && !toolTakes(state.tools.held, target)) {
    events.push({ type: 'wrongTool', need: neededTool(target, state.tools) });
    return;
  }
  if (target && areasToUnlock(state, target) > 0) {
    events.push({ type: 'targetLocked', target: target.index });
    return;
  }
  if (target) useTarget(state, target, power, events);
  if (target) splashNeighbors(state, target, power, events);
  const raking = state.tools.held === 'rake';
  const toBackpack = !raking && !toDumpster && (!target || TARGET_RULES[target.kind].usesBackpack);
  bridge(state, from, events, toBackpack);
  followFocus(state, target?.area ?? state.layerIndex, target?.damage ?? 0);
}

/** A força que derruba a parte do monte de madeira que o nível do machado promete. */
function leastForWood(state: GameState, target: Target | undefined): number {
  const area = dataOf(state).areas[target?.area ?? -1];
  if (state.tools.held !== 'axe' || target?.kind !== 'pile' || !area) return 0;
  const share = atLevel(MILESTONES.axe.pileShare, levelOf(state, 'axe'));
  return Math.ceil(target.pieces * share) * area.resistance * TARGET_RULES.pile.resistanceFactor;
}

/** Machado e marreta: o golpe sobe, desce e só tira quando encosta. */
function updateSwingUse(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  const { held: tool } = state.tools;
  const pulls = updateSwing(state, held && !finaleBusy(state), dt);
  if (pulls === 0 || !isSwingTool(tool)) return;
  const target = state.targets[state.aimTarget];
  const before = target?.piecesLeft ?? 0;
  useOnce(state, target, events, { factor: pulls, least: leastForWood(state, target) });
  if (!target || !toolTakes(tool, target) || areasToUnlock(state, target) > 0) return;
  const from = events.length;
  runCrack(state, target, events);
  bridge(state, from, events, true);
  const pieces = before - target.piecesLeft;
  events.push({ type: 'swingStruck', tool, target: target.index, pieces });
}

/** Quantas puxadas por segundo: o pegador é mais rápido que a Velocidade. */
const pullRate = (state: GameState): number =>
  state.tools.held === 'grabber'
    ? Math.max(GESTURES.grabber.pullsPerSecond, getStatsOf(state).pullsPerSecond)
    : getStatsOf(state).pullsPerSecond;

/** O gancho só puxa depois de prender; as outras ferramentas puxam direto. */
function isConnected(state: GameState, held: boolean, dt: number, events: GameEvent[]): boolean {
  const stuck = updateHook(state, held && !finaleBusy(state), dt, events);
  return stuck || state.tools.held !== 'hook';
}

/** Pá, machado e marreta têm o próprio tempo. Devolve verdadeiro se é uma delas na mão. */
function useWithOwnTiming(
  state: GameState,
  held: boolean,
  dt: number,
  events: GameEvent[],
): boolean {
  if (state.tools.held === 'shovel') {
    updateShovel(state, held, dt, events);
    return true;
  }
  state.gesture.shovelCharge = 0;
  if (isSwingTool(state.tools.held)) {
    updateSwingUse(state, held, dt, events);
    return true;
  }
  resetSwing(state.gesture.swing);
  return false;
}

/** Gancho 20: o segundo objeto preso leva a mesma puxada, e sai junto com o primeiro. */
function pullPartner(state: GameState, first: Target, events: GameEvent[]): void {
  const partner = state.targets[state.hook.partner];
  if (!partner || partner.piecesLeft === 0) return;
  const least = first.piecesLeft === 0 ? bigTotal(dataOf(state), partner) : 0;
  useOnce(state, partner, events, { least });
}

/** Pegador 20: o monte de garrafas sob a mira esvazia sem segurar. */
function emptyBottles(state: GameState, dt: number, events: GameEvent[]): void {
  if (finaleBusy(state)) return;
  const from = events.length;
  const pile = autoEmpty(state, dt, events);
  if (!pile) return;
  bridge(state, from, events, true);
  followFocus(state, pile.area, pile.damage);
}

/** O tranco do gancho no objeto grande: solta de uma vez. Verdadeiro se soltou. */
function yank(state: GameState, dt: number, events: GameEvent[]): boolean {
  const target = state.targets[state.hook.target];
  if (!target || !yanked(state, dt)) return false;
  useOnce(state, target, events, { least: bigTotal(dataOf(state), target) });
  pullPartner(state, target, events);
  return true;
}

/** Lavar é com o jato (sim/jet), não com puxadas. */
const isWashing = (state: GameState, target: Target): boolean =>
  state.tools.held === 'hose' && canBeWashed(target);

/** Mãos vazias e pegador catam o solto do chão. Verdadeiro se isso gastou a puxada. */
function pickLoose(
  state: GameState,
  target: Target | undefined,
  dt: number,
  events: GameEvent[],
): boolean {
  const { held } = state.tools;
  // Mãos vazias sem alvo de puxar: catam o solto mais perto, 4 por segundo.
  if (!target && held === 'hands') {
    if (useHands(state, dt, events)) state.pullCooldownSeconds = 1 / HANDS.pullsPerSecond;
    return true;
  }
  // O pegador recolhe o solto sob a mira e, do nível 15 em diante, o que ficou para trás.
  if (held !== 'grabber' || !grabLoose(state, !target, events)) return false;
  comboStep(state, true, 0, events);
  state.pullCooldownSeconds = 1 / pullRate(state);
  return !target;
}

/** Segurar o botão puxa o alvo mirado, no ritmo da melhoria de Velocidade. */
export function updateUse(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  state.pullCooldownSeconds -= dt;
  if (useWithOwnTiming(state, held, dt, events)) return;
  if (state.tools.held === 'grabber') comboStep(state, false, dt, events);
  const connected = isConnected(state, held, dt, events);
  if (yank(state, dt, events)) return;
  if (!held) {
    emptyBottles(state, dt, events);
    state.pullCooldownSeconds = Math.max(state.pullCooldownSeconds, 0);
    return;
  }
  if (state.pullCooldownSeconds > 1e-9) return;
  const target = state.targets[state.aimTarget];
  const rare = getVisibleRareItems(state).length > 0;
  if (finaleBusy(state)) return;
  if (!rare && pickLoose(state, target, dt, events)) return;
  if (!rare && (!target || !connected || isWashing(state, target))) return;
  const before = events.length;
  useOnce(state, target, events);
  if (target && state.tools.held === 'hook') pullPartner(state, target, events);
  if (state.tools.held === 'grabber' && events.length > before) comboStep(state, true, 0, events);
  // Guarda o atraso de até um passo, para o ritmo não cair por arredondamento.
  const carry = Math.max(state.pullCooldownSeconds, -TIMING.stepSeconds);
  state.pullCooldownSeconds = 1 / pullRate(state) + carry;
}
