import {
  GARI_TOOL_COST,
  type GariToolId,
  type Material,
  STARTING_TOOL,
  TAKEN_BY,
  TOOL_LEVEL_CAPS,
} from '#configuracao/ferramentas/comum/ferramentas';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

/** As ferramentas que a pessoa tem e a que está na mão (ou nenhuma). */
export interface ToolsState {
  /** Nível de cada ferramenta comprada. As mãos não entram. */
  levels: Partial<Record<GariToolId, number>>;
  held: GariToolId | null;
}

export function createTools(): ToolsState {
  return { levels: { [STARTING_TOOL]: 1 }, held: STARTING_TOOL };
}

/** As mãos são de todo mundo; as outras, de quem comprou. */
export const ownsTool = (tools: ToolsState | undefined, tool: GariToolId): boolean =>
  tool === 'hands' || (tools?.levels[tool] ?? 0) > 0;

/** O material do alvo. O lodo não é alvo: ele tem o próprio material, `sludge`. */
export function materialOf(target: Target): Material {
  if (target.kind === 'drain') return 'drain';
  if (target.kind === 'big') return 'big';
  if (target.kind === 'dirt') return 'stain';
  return target.material;
}

/** Um monte que a mangueira lava. O de lama é lama até o fim: não há o que mostrar embaixo. */
export const canBeWashed = (target: Target): boolean =>
  target.kind === 'pile' && target.piecesLeft > 0 && materialOf(target) !== 'mud';

/**
 * Esta ferramenta tira este alvo? As mãos catam qualquer solto e nada além. Os outros alvos pedem
 * a ferramenta do material.
 */
export function toolTakes(tool: GariToolId | null, target: Target): boolean {
  if (!tool) return false;
  if (target.kind === 'loose' && tool === 'hands') return true;
  return TAKEN_BY[materialOf(target)].includes(tool);
}

/** O Escovão é a única que limpa o lodo. */
export const toolTakesSludge = (tool: GariToolId | null): boolean =>
  tool !== null && TAKEN_BY.sludge.includes(tool);

/** Passa a ferramenta para a mão, se a pessoa a tem. As mãos são sempre dela. */
export function selectTool(tools: ToolsState, tool: GariToolId | null): void {
  if (tool === null || tool === 'hands' || (tools.levels[tool] ?? 0) > 0) tools.held = tool;
}

/** A ferramenta que a mira manda pegar: a primeira que a pessoa já tem, ou a primeira de todas. */
export function neededTool(target: Target, tools?: ToolsState): GariToolId {
  const options = TAKEN_BY[materialOf(target)];
  const owned = options.find((tool) => ownsTool(tools, tool));
  return owned ?? options[0] ?? 'hands';
}

/** O nível mais alto que a pessoa pode comprar agora: abrir a feira e o parque libera mais. */
export function toolLevelCap(state: GameState): number {
  if (state.regionsOpen.includes('park')) return TOOL_LEVEL_CAPS.park;
  return state.regionsOpen.includes('market') ? TOOL_LEVEL_CAPS.market : TOOL_LEVEL_CAPS.plaza;
}

/** Preço de comprar a ferramenta (nível 0) ou de subir para o nível seguinte. */
export function getToolCost(state: GameState, tool: GariToolId): number | null {
  const price = GARI_TOOL_COST[tool];
  const level = state.tools.levels[tool] ?? 0;
  if (!price || level >= toolLevelCap(state)) return null;
  return Math.round(price.baseCost * price.costGrowth ** level);
}

/** Compra a ferramenta, ou o nível seguinte dela. A primeira compra já a põe na mão. */
export function buyTool(state: GameState, tool: GariToolId, events: GameEvent[]): void {
  const cost = getToolCost(state, tool);
  if (cost === null || state.money < cost) return;
  state.money -= cost;
  const level = (state.tools.levels[tool] ?? 0) + 1;
  state.tools.levels[tool] = level;
  if (level === 1) state.tools.held = tool;
  events.push({ type: 'toolBought', tool, level });
}
