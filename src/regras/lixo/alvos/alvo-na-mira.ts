import { type GariToolId, GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { CAMERA } from '#configuracao/jogador/camera';
import { AIM } from '#configuracao/jogador/pontos-de-uso';
import { TARGET_RULES, type TargetKind } from '#configuracao/lixo/tipos-de-alvo';
import { drainLeftToClean } from '#regras/agua/ralos';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { reachOf } from '#regras/ferramentas/comum/gestos';
import {
  canBeWashed,
  neededTool,
  ownsTool,
  toolTakes,
} from '#regras/ferramentas/comum/posse-e-troca';
import { rakeCount } from '#regras/ferramentas/rastelo/rastelo';
import { isCollapsed, type Target } from '#regras/lixo/alvos/alvos';
import { collectNearby } from '#regras/lixo/alvos/grade-de-alvos';
import { areasToUnlock } from '#regras/lixo/areas/area-presa';
import { getFreeSpace } from '#regras/lixo/mochila/mochila';
import { finaleBusy, type GameState } from '#regras/partida/estado';

export interface Point {
  x: number;
  y: number;
  z: number;
}

/** Os alvos que se miram e puxam. */
export const PULLED: readonly TargetKind[] = ['pile', 'big', 'drain'];
export type PulledKind = 'pile' | 'big' | 'drain';

const RADIANS = Math.PI / 180;
const candidates: number[] = [];
const eye: Point = { x: 0, y: 0, z: 0 };
const look: Point = { x: 0, y: 0, z: 0 };
function readEye({ player }: GameState): void {
  eye.x = player.x;
  eye.y = player.y + CAMERA.eyeHeightMeters;
  eye.z = player.z;
  look.x = -Math.sin(player.yaw) * Math.cos(player.pitch);
  look.y = Math.sin(player.pitch);
  look.z = -Math.cos(player.yaw) * Math.cos(player.pitch);
}

/** O ponto que se mira no alvo, um pouco acima do chão dele. */
export function getTargetCenter(target: Target, out: Point): Point {
  out.x = target.x;
  out.y = target.y + AIM.centerHeightMeters[target.kind];
  out.z = target.z;
  return out;
}

/** Ângulo, em radianos, entre o olhar e o alvo; infinito se está além do alcance. */
function angleTo(target: Target, reach: number): number {
  const dx = target.x - eye.x;
  const dy = target.y + AIM.centerHeightMeters[target.kind] - eye.y;
  const dz = target.z - eye.z;
  // O alcance conta no chão, a partir da pessoa: a altura dos olhos não encurta o braço.
  if (Math.hypot(dx, dz) > reach) return Number.POSITIVE_INFINITY;
  const length = Math.hypot(dx, dy, dz);
  if (length < 1e-6) return 0;
  const cos = (dx * look.x + dy * look.y + dz * look.z) / length;
  return Math.acos(Math.max(-1, Math.min(1, cos)));
}

/** Cravado, o rastelo e o gancho seguem presos ao alvo enquanto a pessoa recua. */
function dragOf(state: GameState): number {
  if (state.tools.held === 'rake') return GESTURES.rake.dragMeters;
  return state.tools.held === 'hook' && state.hook.stage === 'stuck' ? GESTURES.hook.dragMeters : 0;
}

/** Segurando o botão, o alvo continua o mesmo até acabar, sair do alcance ou a mira virar. */
function stillLocked(current: Target | undefined, reach: number): boolean {
  if (!current || current.piecesLeft === 0 || isCollapsed(current)) return false;
  return angleTo(current, reach) <= AIM.lockDegrees * RADIANS;
}

/**
 * O alvo que a pessoa quer usar, ou -1. Nota = ângulo e distância, com vantagem para o atual.
 * `held`: o botão está segurado, e então o alvo fica preso.
 */
export function pickTarget(state: GameState, held: boolean): number {
  if (state.finished || finaleBusy(state)) return -1;
  readEye(state);
  const current = state.targets[state.aimTarget];
  const reach = reachOf(state);
  if (held && stillLocked(current, reach + dragOf(state))) return state.aimTarget;
  collectNearby(state.targets, state.player.x, state.player.z, candidates, reach);
  let best = -1;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const index of candidates) {
    const target = state.targets[index];
    // Solto e mancha não se miram: a ferramenta de chão pega ao passar.
    if (!target || target.piecesLeft === 0 || !PULLED.includes(target.kind) || isCollapsed(target))
      continue;
    const angle = angleTo(target, reach);
    const cone = AIM.coneDegrees * RADIANS;
    if (angle > cone) continue;
    const distance = Math.hypot(target.x - eye.x, target.z - eye.z) / reach;
    let score = angle / cone + AIM.distanceWeight * distance;
    if (index === state.aimTarget) score -= AIM.currentBonus;
    if (score < bestScore) {
      bestScore = score;
      best = index;
    }
  }
  return best;
}

/**
 * Sem nada ao alcance: um monte ou objeto grande bem no meio da mira, um pouco mais longe, que a
 * ferramenta da mão tiraria. A mira diz para chegar perto.
 */
export function pickFarTarget(state: GameState): number {
  if (state.aimTarget >= 0 || state.finished || finaleBusy(state)) return -1;
  readEye(state);
  const reach = reachOf(state) * AIM.hintReachShare;
  collectNearby(state.targets, state.player.x, state.player.z, candidates, reach);
  let best = -1;
  let bestAngle = AIM.farConeDegrees * RADIANS;
  for (const index of candidates) {
    const target = state.targets[index];
    if (!target || target.piecesLeft === 0 || isCollapsed(target)) continue;
    if (target.kind !== 'pile' && target.kind !== 'big') continue;
    const angle = angleTo(target, reach);
    if (angle > bestAngle || !toolTakes(state.tools.held, target)) continue;
    bestAngle = angle;
    best = index;
  }
  return best;
}

/** O ponto mirado, para os efeitos e o realce. Falso se não há alvo. */
export function getAimPoint(state: GameState, out: Point): boolean {
  const target = state.targets[state.aimTarget];
  if (!target || target.piecesLeft === 0) return false;
  getTargetCenter(target, out);
  return true;
}

export type TargetHint =
  | { kind: 'none' | 'full' }
  | { kind: 'use'; target: PulledKind; washed: boolean }
  /** A mangueira num monte ainda sujo, ou já lavado. */
  | { kind: 'wash'; done: boolean }
  /** O ralo ainda não liberou: faltam estas peças da área. */
  | { kind: 'locked'; left: number }
  /** O concreto espera: faltam estas áreas limpas (D8). */
  | { kind: 'areaLocked'; missing: number }
  /** Há um alvo na mira, mas longe demais. */
  | { kind: 'far' }
  /** A ferramenta da mão não tira este alvo: `need` é a certa e `owned`, se já é da pessoa. */
  | { kind: 'wrong'; need: GariToolId; owned: boolean };

/** O que dizer sobre o alvo mirado: o verbo do tipo ou mochila cheia. */
export function getTargetHint(state: GameState): TargetHint {
  const target = state.targets[state.aimTarget];
  if (!target || target.piecesLeft === 0) return { kind: state.farTarget >= 0 ? 'far' : 'none' };
  const missing = areasToUnlock(state, target);
  if (missing > 0) return { kind: 'areaLocked', missing };
  const rules = TARGET_RULES[target.kind];
  const stats = getStatsOf(state);
  const left = target.kind === 'drain' ? drainLeftToClean(state, target.area) : 0;
  if (left > 0) return { kind: 'locked', left };
  if (state.tools.held === 'hose' && canBeWashed(target))
    return { kind: 'wash', done: target.wash >= 1 };
  const raking = state.tools.held === 'rake' && rakeCount(state) > 0;
  if (rules.usesBackpack && !raking && getFreeSpace(state, stats.capacity) === 0)
    return { kind: 'full' };
  if (!toolTakes(state.tools.held, target)) {
    const need = neededTool(target, state.tools);
    return { kind: 'wrong', need, owned: ownsTool(state.tools, need) };
  }
  // A mira só escolhe alvos que se puxam.
  return { kind: 'use', target: target.kind as PulledKind, washed: target.wash >= 1 };
}
