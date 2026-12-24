// Segurar e andar: a cabeça da ferramenta vai à frente da pessoa e apaga o lodo por onde passa.
import { FLOOR_TOOL, FLOOR_TOOLS, type FloorTool } from '../config/floor-tools';
import { AIM } from '../config/interactions';
import { SLUDGE, SLUDGE_ZONES } from '../config/sludge';
import { PULLED } from './aim-target';
import type { GameEvent } from './events';
import { GROUND } from './ground';
import { wipe } from './sludge';
import { CELL_METERS } from './sludge-map';
import type { GameState } from './state';
import { getStats } from './stats';
import { collectWithTool } from './tool-collect';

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
  /** Quanto saiu neste passo, em unidades da grade. */
  removed: number;
  scrubSeconds: number;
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
    removed: 0,
    scrubSeconds: 0,
    moneyCarry: 0,
  };
}

export function getFloorTool(state: GameState): FloorTool {
  const last = FLOOR_TOOLS.length - 1;
  return FLOOR_TOOLS[Math.min(last, state.levels.size)] as FloorTool;
}

/** Mirando baixo, a cabeça vem para perto; no horizonte, continua à frente. */
function headDistance(pitch: number, tool: FloorTool): number {
  const giant = tool.kind === 'machine';
  const { nearMeters, farMeters } = giant ? FLOOR_TOOL.giant : FLOOR_TOOL;
  const down = Math.max(0.01, -pitch);
  const looked = Math.max(
    nearMeters,
    Math.min(farMeters, FLOOR_TOOL.eyeHeightMeters / Math.tan(down)),
  );
  // Cabeça larga vai um pouco mais à frente; a gigante já tem a distância dela.
  return giant ? looked : looked + tool.widthMeters * 0.12;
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
  head.y = Math.max(GROUND.heightAt(head.x, head.z) ?? state.player.y, waterMeters);
}

/** Lodo paga na hora, sem passar pela mochila. */
function pay(state: GameState, leftBefore: readonly number[]): void {
  const cellArea = CELL_METERS * CELL_METERS;
  const price = getStats(state.levels).priceMultiplier;
  let money = 0;
  for (let zone = 0; zone < SLUDGE_ZONES; zone++) {
    const out = (leftBefore[zone] ?? 0) - (state.sludge.left[zone] ?? 0);
    if (out <= 0) continue;
    const bonus = zone === SLUDGE_ZONES - 1 ? 1 : 1 + FLOOR_TOOL.areaBonus * zone;
    const resistance = FLOOR_TOOL.zoneResistance[zone] ?? 0;
    money += (out / SLUDGE.full) * cellArea * resistance * bonus;
  }
  const head = state.floorTool;
  head.moneyCarry += money * FLOOR_TOOL.moneyPerResistanceMeter * price;
  const whole = Math.floor(head.moneyCarry);
  head.moneyCarry -= whole;
  state.money += whole;
}

const before = new Array<number>(SLUDGE_ZONES).fill(0);

export function updateFloorTool(
  state: GameState,
  held: boolean,
  dtSeconds: number,
  waterMeters: number,
  events: GameEvent[],
): void {
  const head = state.floorTool;
  const aimed = state.aimSeconds >= AIM.dwellSeconds ? state.targets[state.aimTarget] : undefined;
  head.equipped = state.finale.stage === 'none' && !(aimed && PULLED.includes(aimed.kind));
  head.removed = 0;
  const wiping = held && head.equipped;
  if (wiping) head.scrubSeconds += dtSeconds;
  const tool = getFloorTool(state);
  const fromX = head.x;
  const fromZ = head.z;
  placeHead(state, tool, waterMeters);
  // O primeiro passo do traço não liga o ponto de antes: a pessoa pode ter andado longe.
  if (wiping) {
    for (let zone = 0; zone < SLUDGE_ZONES; zone++) before[zone] = state.sludge.left[zone] ?? 0;
    head.removed = wipe(state.sludge, state.targets, {
      fromX: head.wiping ? fromX : head.x,
      fromZ: head.wiping ? fromZ : head.z,
      toX: head.x,
      toZ: head.z,
      widthMeters: tool.widthMeters,
      strength: getStats(state.levels).strength,
      dtSeconds,
    });
    if (head.removed > 0) pay(state, before);
    collectWithTool(state, tool.widthMeters, dtSeconds, events);
  }
  head.wiping = wiping;
}
