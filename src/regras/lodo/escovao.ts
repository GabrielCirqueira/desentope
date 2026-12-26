// Segurar e andar: a cabeça da ferramenta vai à frente da pessoa e apaga o lodo por onde passa.

import { STREAK } from '#configuracao/comercio/sem-parar';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { AIM } from '#configuracao/jogador/pontos-de-uso';
import { FLOOR_TOOL, FLOOR_TOOLS, type FloorTool } from '#configuracao/lodo/escovoes';
import { SLUDGE } from '#configuracao/lodo/lodo';
import { PERKS } from '#configuracao/reabertura/lojas';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { PULLED } from '#regras/lixo/alvos/alvo-na-mira';
import { type Stroke, wipe } from '#regras/lodo/lodo';
import { CELL_METERS } from '#regras/lodo/lodo-que-conta';
import { collectWithTool } from '#regras/lodo/recolher-com-o-escovao';
import { finaleBusy, type GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { hasPerk } from '#regras/reabertura/vantagens-das-lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export interface FloorToolState {
  /** Na mão: some quando a mira está num monte, objeto grande ou ralo. */
  equipped: boolean;
  /** Apagando neste passo. */
  wiping: boolean;
  /** Empurrando um rolo de lixo, com a mochila cheia. */
  pushing: boolean;
  /** Onde a cabeça está. */
  x: number;
  y: number;
  z: number;
  /** Nível 15: o quanto a faixa já cresceu para os lados, de 0 a 1. */
  spread: number;
  /** Quanto saiu neste passo, em unidades da grade. */
  removed: number;
  scrubSeconds: number;
  /** "Sem parar": multiplicador do dinheiro do lodo e há quanto tempo limpa sem pausa. */
  streak: number;
  streakSeconds: number;
  idleSeconds: number;
  /** Centavos que ainda não viraram dinheiro inteiro. */
  moneyCarry: number;
}

export function createFloorTool(): FloorToolState {
  return {
    equipped: false,
    wiping: false,
    pushing: false,
    x: 0,
    y: 0,
    z: 0,
    spread: 0,
    removed: 0,
    scrubSeconds: 0,
    streak: 1,
    streakSeconds: 0,
    idleSeconds: 0,
    moneyCarry: 0,
  };
}

export function getFloorTool(state: GameState): FloorTool {
  const last = FLOOR_TOOLS.length - 1;
  return FLOOR_TOOLS[Math.min(last, state.levels.size)] as FloorTool;
}

/** Do nível 15 em diante a faixa cresce sozinha para os dois lados enquanto se limpa. */
function updateSpread(state: GameState, wiping: boolean, dtSeconds: number): void {
  const { spreadAt, spreadSeconds } = MILESTONES.scrubber;
  const head = state.floorTool;
  const grows = wiping && state.levels.size + 1 >= spreadAt;
  const change = dtSeconds / spreadSeconds;
  head.spread = Math.min(1, Math.max(0, head.spread + (grows ? change : -change)));
}

/** A largura que sai limpa agora: a da cabeça e, no nível 15, a espuma dos lados. */
export const scrubWidth = (state: GameState): number =>
  getFloorTool(state).widthMeters + 2 * MILESTONES.scrubber.spreadMeters * state.floorTool.spread;

/** Correndo, a passada é rasa; o Escovão 20 limpa igual andando ou correndo. */
function runShare(state: GameState): number {
  const { runFreeAt, runStrengthShare } = MILESTONES.scrubber;
  return state.running && state.levels.size + 1 < runFreeAt ? runStrengthShare : 1;
}

/** A gigante chega mais perto quanto mais se olha para baixo, para nunca ficar na frente da mira. */
function giantDistance(down: number): number {
  const { nearMeters, farMeters, eyeLiftMeters, topMeters, frontMeters, clearRadians } =
    FLOOR_TOOL.giant;
  const above = FLOOR_TOOL.eyeHeightMeters + eyeLiftMeters - topMeters;
  const clear = above / Math.tan(down + clearRadians) - frontMeters;
  return Math.max(nearMeters, Math.min(farMeters, clear));
}

/** Mirando baixo, a cabeça vem para perto; no horizonte, continua à frente. */
export function headDistance(pitch: number, tool: FloorTool): number {
  const down = Math.max(0.01, -pitch);
  if (tool.kind === 'machine') return giantDistance(down);
  const { nearMeters, farMeters, eyeHeightMeters } = FLOOR_TOOL;
  const looked = Math.max(nearMeters, Math.min(farMeters, eyeHeightMeters / Math.tan(down)));
  // Cabeça larga vai um pouco mais à frente.
  return looked + tool.widthMeters * 0.12;
}

function placeHead(state: GameState, tool: FloorTool, waterMeters: number): void {
  const head = state.floorTool;
  const { x, z, yaw, pitch } = state.player;
  const forward = headDistance(pitch, tool);
  const side = tool.scrubs
    ? Math.sin(head.scrubSeconds * FLOOR_TOOL.scrubRadiansPerSecond) * FLOOR_TOOL.scrubMeters
    : 0;
  head.x = x - Math.sin(yaw) * forward + Math.cos(yaw) * side;
  head.z = z - Math.cos(yaw) * forward - Math.sin(yaw) * side;
  head.y = Math.max(dataOf(state).ground.heightAt(head.x, head.z) ?? state.player.y, waterMeters);
}

/** Lodo paga na hora, sem passar pela mochila. */
function pay(state: GameState, leftBefore: readonly number[]): void {
  const cellArea = CELL_METERS * CELL_METERS;
  let money = 0;
  const zones = state.sludge.left.length;
  for (let zone = 0; zone < zones; zone++) {
    const out = (leftBefore[zone] ?? 0) - (state.sludge.left[zone] ?? 0);
    if (out <= 0) continue;
    const bonus = zone === zones - 1 ? 1 : 1 + FLOOR_TOOL.areaBonus * zone;
    const resistance = FLOOR_TOOL.zoneResistance[zone] ?? 0;
    money += (out / SLUDGE.full) * cellArea * resistance * bonus;
  }
  const head = state.floorTool;
  payCents(state, money * FLOOR_TOOL.moneyPerResistanceMeter * head.streak);
}

/** Reaproveitada a cada quadro; ganha o tamanho das zonas da região de agora. */
const before: number[] = [];

/** Apaga o lodo num trecho e paga por ele. Devolve quanto saiu. */
export function washLine(state: GameState, stroke: Stroke): number {
  before.length = state.sludge.left.length;
  for (let zone = 0; zone < before.length; zone++) before[zone] = state.sludge.left[zone] ?? 0;
  const removed = wipe(state.sludge, state.targets, stroke);
  if (removed > 0) pay(state, before);
  return removed;
}

/** Junta centavos até virarem dinheiro inteiro. */
export function payCents(state: GameState, money: number): void {
  const head = state.floorTool;
  head.moneyCarry += money;
  const whole = Math.floor(head.moneyCarry);
  head.moneyCarry -= whole;
  state.money += whole;
}

export function updateFloorTool(
  state: GameState,
  held: boolean,
  dtSeconds: number,
  waterMeters: number,
  events: GameEvent[],
): void {
  const head = state.floorTool;
  const aimed = state.aimSeconds >= AIM.dwellSeconds ? state.targets[state.aimTarget] : undefined;
  head.equipped =
    state.tools.held === 'scrubber' &&
    !finaleBusy(state) &&
    !(aimed && PULLED.includes(aimed.kind));
  head.removed = 0;
  const wiping = held && head.equipped;
  if (wiping) head.scrubSeconds += dtSeconds;
  const tool = getFloorTool(state);
  const fromX = head.x;
  const fromZ = head.z;
  placeHead(state, tool, waterMeters);
  updateSpread(state, wiping, dtSeconds);
  const widthMeters = scrubWidth(state);
  // O primeiro passo do traço não liga o ponto de antes: a pessoa pode ter andado longe.
  if (wiping) {
    head.removed = washLine(state, {
      fromX: head.wiping ? fromX : head.x,
      fromZ: head.wiping ? fromZ : head.z,
      toX: head.x,
      toZ: head.z,
      widthMeters,
      strength: getStatsOf(state).strength * tool.strengthFactor * runShare(state),
      dtSeconds,
    });
    collectWithTool(state, widthMeters, dtSeconds * runShare(state), events);
  }
  updateStreak(head, dtSeconds, streakGrace(state));
  head.wiping = wiping;
}

/** A Sorveteria aberta dá uns décimos a mais antes de a sequência cair. */
const streakGrace = (state: GameState): number =>
  hasPerk(state, 'streakHold') ? PERKS.streakHoldSeconds : 0;

/** Sobe o multiplicador enquanto limpa sem pausa; a pausa longa o zera. */
function updateStreak(head: FloorToolState, dtSeconds: number, extraGapSeconds: number): void {
  if (head.removed > 0) {
    head.idleSeconds = 0;
    head.streakSeconds += dtSeconds;
    const steps = Math.floor(head.streakSeconds / STREAK.secondsPerStep);
    head.streak = Math.min(STREAK.maxMultiplier, 1 + steps * STREAK.stepSize);
    return;
  }
  head.idleSeconds += dtSeconds;
  if (head.idleSeconds > STREAK.gapSeconds + extraGapSeconds) {
    head.streak = 1;
    head.streakSeconds = 0;
  }
}
