import {
  AREA_MATERIALS,
  type GariToolId,
  type Material,
  STARTING_TOOL,
  TAKEN_BY,
} from '../config/tools';
import type { Target } from './targets';

/** As ferramentas que a pessoa tem e a que está na mão (ou nenhuma). */
export interface ToolsState {
  /** Nível de cada ferramenta comprada. As mãos não entram. */
  levels: Partial<Record<GariToolId, number>>;
  held: GariToolId | null;
}

export function createTools(): ToolsState {
  return { levels: { [STARTING_TOOL]: 1 }, held: STARTING_TOOL };
}

/** O material do alvo. O lodo não é alvo: ele tem o próprio material, `sludge`. */
export function materialOf(target: Target): Material {
  if (target.kind === 'drain') return 'drain';
  if (target.kind === 'big') return 'big';
  if (target.kind === 'dirt') return 'stain';
  return AREA_MATERIALS[target.area] ?? 'leaves';
}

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
