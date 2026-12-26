// O gancho (F03): o clique o lança, ele prende no alvo e puxa pela corda enquanto se segura.

import { GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { isWalkingBackward } from '#regras/ferramentas/comum/gestos';
import { levelOf } from '#regras/ferramentas/comum/marcos-de-nivel';
import { partnerOf } from '#regras/ferramentas/comum/niveis-altos';
import { neededTool, toolTakes } from '#regras/ferramentas/comum/posse-e-troca';
import { areasToUnlock } from '#regras/lixo/areas/area-presa';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

export type HookStage = 'idle' | 'flying' | 'stuck' | 'returning';

export interface HookState {
  stage: HookStage;
  /** Há quanto tempo está nesta etapa. */
  seconds: number;
  /** O alvo para onde foi lançado, ou -1. */
  target: number;
  /** Nível 20: o segundo objeto grande preso junto, ou -1. */
  partner: number;
  /** Preso num objeto grande: há quanto tempo a pessoa recua sem parar. */
  yankSeconds: number;
  /** Já lançou neste clique: segurando, só sai de novo se houver outro alvo na mira. */
  spent: boolean;
}

export const createHook = (): HookState => ({
  stage: 'idle',
  seconds: 0,
  target: -1,
  partner: -1,
  yankSeconds: 0,
  spent: false,
});

function enter(hook: HookState, stage: HookStage): void {
  hook.stage = stage;
  hook.seconds = 0;
  hook.yankSeconds = 0;
}

function canLaunch(state: GameState): boolean {
  const aimed = state.targets[state.aimTarget];
  return !state.hook.spent || (aimed !== undefined && toolTakes('hook', aimed));
}

function launch(state: GameState, events: GameEvent[]): void {
  const { hook } = state;
  hook.target = state.aimTarget;
  hook.partner = -1;
  hook.spent = true;
  enter(hook, 'flying');
  events.push({ type: 'hookThrown', target: hook.target });
}

/** Chegou na ponta do voo: prende no que a ferramenta tira; no resto, bate e volta. */
function land(state: GameState, held: boolean, events: GameEvent[]): void {
  const { hook } = state;
  const target = state.targets[hook.target];
  const there = target !== undefined && target.piecesLeft > 0;
  const locked = there && areasToUnlock(state, target) > 0;
  const hits = there && !locked && toolTakes('hook', target);
  // Bateu no que ele não tira: a batida seca de sempre, e a mira ensina qual pegar.
  if (locked) events.push({ type: 'targetLocked', target: hook.target });
  else if (there && !hits)
    events.push({ type: 'wrongTool', need: neededTool(target, state.tools) });
  if (hits && held && state.aimTarget === hook.target) {
    enter(hook, 'stuck');
    hook.partner = partnerOf(state, hook.target);
    events.push({ type: 'hookStuck', target: hook.target });
    return;
  }
  enter(hook, 'returning');
}

/**
 * Anda com o gancho um passo. Devolve verdadeiro enquanto ele está preso e puxando: só então a
 * regra de puxar tira peças.
 */
export function updateHook(
  state: GameState,
  held: boolean,
  dtSeconds: number,
  events: GameEvent[],
): boolean {
  const { hook } = state;
  if (state.tools.held !== 'hook') {
    if (hook.stage !== 'idle') Object.assign(hook, createHook());
    return false;
  }
  if (!held) hook.spent = false;
  hook.seconds += dtSeconds;
  const arrived = hook.seconds >= GESTURES.hook.flightSeconds - 1e-9;
  if (hook.stage === 'idle' && held && canLaunch(state)) launch(state, events);
  else if (hook.stage === 'flying' && arrived) land(state, held, events);
  else if (hook.stage === 'returning' && arrived) enter(hook, 'idle');
  else if (hook.stage === 'stuck') {
    const target = state.targets[hook.target];
    const free = !target || target.piecesLeft === 0 || state.aimTarget !== hook.target;
    if (!held || free) enter(hook, 'returning');
  }
  return hook.stage === 'stuck';
}

/** Nível 10: preso num objeto grande, recuar com força o arranca de uma vez. Verdadeiro no tranco. */
export function yanked(state: GameState, dtSeconds: number): boolean {
  const { hook } = state;
  const { yankAt, yankSeconds } = MILESTONES.hook;
  const big = state.targets[hook.target]?.kind === 'big';
  if (hook.stage !== 'stuck' || !big || levelOf(state, 'hook') < yankAt) return false;
  hook.yankSeconds = isWalkingBackward(state) ? hook.yankSeconds + dtSeconds : 0;
  return hook.yankSeconds >= yankSeconds;
}
