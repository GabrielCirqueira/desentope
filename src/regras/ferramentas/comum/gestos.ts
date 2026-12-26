import {
  type GariToolId,
  GESTURES,
  TOOL_LEVELS,
} from '#configuracao/ferramentas/comum/ferramentas';
import { AIM } from '#configuracao/jogador/pontos-de-uso';
import { hookPieces, shovelBand } from '#regras/ferramentas/comum/marcos-de-nivel';
import { createSwing, type SwingState } from '#regras/ferramentas/golpe/golpe';
import type { Power } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

/** O que cada gesto guarda entre um passo e outro. */
export interface GestureState {
  /** Pá: de 0 (vazia) a 1 (cheia). */
  shovelCharge: number;
  /** Pá: o alvo de onde veio a carga, ou -1. */
  shovelTarget: number;
  /** Pegador: peças seguidas e o tempo desde a última. */
  combo: number;
  comboSeconds: number;
  /** Pegador 20: peças que o monte sozinho já pode soltar. */
  emptying: number;
  /** Machado e marreta: o golpe no ar. */
  swing: SwingState;
}

export function createGesture(): GestureState {
  return {
    shovelCharge: 0,
    shovelTarget: -1,
    combo: 0,
    comboSeconds: 0,
    emptying: 0,
    swing: createSwing(),
  };
}

/** A pessoa anda para trás em relação ao olhar neste passo? */
export function isWalkingBackward(state: GameState): boolean {
  const { player, previousPlayer } = state;
  const dx = player.x - previousPlayer.x;
  const dz = player.z - previousPlayer.z;
  const length = Math.hypot(dx, dz);
  if (length < 1e-6) return false;
  const dot = (dx * -Math.sin(player.yaw) + dz * -Math.cos(player.yaw)) / length;
  return dot <= GESTURES.backwardDot;
}

/** O alcance da mira com esta ferramenta, neste nível. */
export function reachAt(tool: GariToolId | null, level: number): number {
  const extra =
    tool && tool in GESTURES.reachMeters
      ? GESTURES.reachMeters[tool as keyof typeof GESTURES.reachMeters]
      : 0;
  const bonus = Math.max(0, level - 1) * TOOL_LEVELS.reachPerLevelMeters;
  return Math.max(AIM.reachMeters, extra) + (extra > 0 ? bonus : 0);
}

/** O alcance da mira com a ferramenta da mão. */
export const reachOf = (state: GameState): number => reachAt(state.tools.held, toolLevel(state));

/** Quantos marcos acima do 10 (15 e 20) este nível já passou. */
function marksAbove(level: number): number {
  let marks = 0;
  for (const mark of TOOL_LEVELS.milestones) if (mark > 10 && level >= mark) marks += 1;
  return marks;
}

/** Os marcos acima do 10 que a ferramenta da mão já passou. */
export const upperMarks = (state: GameState): number => marksAbove(toolLevel(state));

/** Quantas vezes a força da pessoa esta ferramenta rende neste nível, sem contar o gesto. */
export function levelPower(tool: GariToolId | null, level: number): number {
  const base = 1 + Math.max(0, level - 1) * TOOL_LEVELS.strengthPerLevel;
  if (tool === 'grabber') return base * piecesAtOnce(level);
  if (tool === 'hook') return base * hookPieces(level);
  return base;
}

/** Quantas peças saem juntas com a ferramenta da mão. */
export function atOnceOf({ tools }: GameState): number {
  if (tools.held === 'grabber') return piecesAtOnce(tools.levels.grabber ?? 1);
  return tools.held === 'hook' ? hookPieces(tools.levels.hook ?? 1) : 1;
}

/** A força do gesto: o rastelo junta andando para trás, o gancho puxa mais assim. */
export function gesturePower(state: GameState, base: Power): Power {
  const backward = isWalkingBackward(state);
  let factor = 1;
  if (state.tools.held === 'rake') {
    factor = backward ? GESTURES.rake.backwardFactor : GESTURES.rake.standingFactor;
  } else if (state.tools.held === 'hook') {
    factor = backward ? GESTURES.hook.backwardFactor : GESTURES.hook.standingFactor;
  }
  factor *= levelPower(state.tools.held, toolLevel(state));
  return { ...base, strength: base.strength * factor, atOnce: atOnceOf(state) };
}

/** O nível da ferramenta na mão (1 se não tem nível, como as mãos). */
export function toolLevel(state: GameState): number {
  const held = state.tools.held;
  return held ? (state.tools.levels[held] ?? 1) : 1;
}

/** Pegador: 1 peça por vez, 2 no nível 5, 3 no 10, 4 no 15 e 6 no 20. */
function piecesAtOnce(level: number): number {
  if (level >= TOOL_LEVELS.grabberSixAt) return 6;
  if (level >= TOOL_LEVELS.grabberQuadAt) return 4;
  if (level >= TOOL_LEVELS.grabberTripleAt) return 3;
  return level >= TOOL_LEVELS.grabberDoubleAt ? 2 : 1;
}

/** Pegador: cada peça em sequência sobe uma nota; no décimo, um brinde. */
export function comboStep(
  state: GameState,
  took: boolean,
  dtSeconds: number,
  events: GameEvent[],
): void {
  const gesture = state.gesture;
  gesture.comboSeconds += dtSeconds;
  if (!took) {
    if (gesture.comboSeconds > GESTURES.grabber.comboGapSeconds) gesture.combo = 0;
    return;
  }
  gesture.combo = gesture.comboSeconds <= GESTURES.grabber.comboGapSeconds ? gesture.combo + 1 : 1;
  gesture.comboSeconds = 0;
  events.push({ type: 'combo', step: gesture.combo });
  if (gesture.combo >= GESTURES.grabber.comboLength) gesture.combo = 0;
}

/** Fator da pá ao soltar: faixa clara joga cheia (o dobro), antes ou depois joga metade. */
export function shovelFactor(charge: number, level: number): number {
  const { goodFactor, missFactor } = GESTURES.shovel;
  const { from, to } = shovelBand(level);
  return charge >= from && charge <= to ? goodFactor : missFactor;
}
