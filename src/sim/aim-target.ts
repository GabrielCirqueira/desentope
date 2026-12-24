import { AREAS } from '../config/areas';
import { CAMERA } from '../config/camera';
import { AIM } from '../config/interactions';
import { TARGET_RULES, type TargetKind } from '../config/targets';
import { UPGRADES } from '../config/upgrades';
import { getFreeSpace } from './backpack';
import { drainLeftToClean } from './drains';
import type { GameState } from './state';
import { getStats, getUpgradeValue } from './stats';
import { collectNearby } from './target-grid';
import type { Target } from './targets';
import { washReachMeters } from './washing';

export interface Point {
  x: number;
  y: number;
  z: number;
}

export type Crosshair = 'none' | 'pull' | 'full';

const RADIANS = Math.PI / 180;
const candidates: number[] = [];
const eye: Point = { x: 0, y: 0, z: 0 };
const look: Point = { x: 0, y: 0, z: 0 };
/** Até onde a sujeira se alcança com a ferramenta de agora; o resto usa `AIM.reachMeters`. */
let dirtReach: number = AIM.reachMeters;

const reachOf = (target: Target): number => (target.kind === 'dirt' ? dirtReach : AIM.reachMeters);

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
function angleTo(target: Target): number {
  const dx = target.x - eye.x;
  const dy = target.y + AIM.centerHeightMeters[target.kind] - eye.y;
  const dz = target.z - eye.z;
  // O alcance conta no chão, a partir da pessoa: a altura dos olhos não encurta o braço.
  if (Math.hypot(dx, dz) > reachOf(target)) return Number.POSITIVE_INFINITY;
  const length = Math.hypot(dx, dy, dz);
  if (length < 1e-6) return 0;
  const cos = (dx * look.x + dy * look.y + dz * look.z) / length;
  return Math.acos(Math.max(-1, Math.min(1, cos)));
}

const coneOf = (target: Target): number =>
  (target.kind === 'loose' ? AIM.looseConeDegrees : AIM.coneDegrees) * RADIANS;

/** Segurando o botão, o alvo continua o mesmo até acabar, sair do alcance ou a mira virar. */
function stillLocked(current: Target | undefined): boolean {
  if (!current || current.piecesLeft === 0) return false;
  return angleTo(current) <= AIM.lockDegrees * RADIANS;
}

/**
 * O alvo que a pessoa quer usar, ou -1. Nota = ângulo e distância, com vantagem para o atual.
 * `held`: o botão está segurado, e então o alvo fica preso.
 */
export function pickTarget(state: GameState, held: boolean): number {
  if (state.finished || state.finale.stage !== 'none') return -1;
  readEye(state);
  dirtReach = washReachMeters(state);
  const current = state.targets[state.aimTarget];
  if (held && stillLocked(current)) return state.aimTarget;
  collectNearby(state.targets, state.player.x, state.player.z, candidates);
  let best = -1;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const index of candidates) {
    const target = state.targets[index];
    if (!target || target.piecesLeft === 0) continue;
    const angle = angleTo(target);
    const cone = coneOf(target);
    if (angle > cone) continue;
    const distance = Math.hypot(target.x - eye.x, target.z - eye.z) / reachOf(target);
    let score = angle / cone + AIM.distanceWeight * distance;
    if (index === state.aimTarget) score -= AIM.currentBonus;
    if (score < bestScore) {
      bestScore = score;
      best = index;
    }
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
  | { kind: 'use'; target: TargetKind }
  | { kind: 'weak'; strengthLevel: number }
  /** O ralo ainda não liberou: faltam estas peças da área. */
  | { kind: 'locked'; left: number };

/** Menor nível de Força cujo dano por puxada alcança o mínimo da área. */
export function strengthLevelFor(minStrength: number): number {
  for (let level = 0; level <= UPGRADES.strength.maxLevel; level++) {
    if (getUpgradeValue('strength', level) >= minStrength) return level;
  }
  return UPGRADES.strength.maxLevel;
}

/** O que dizer sobre o alvo mirado: o verbo do tipo, falta Força ou mochila cheia. */
export function getTargetHint(state: GameState): TargetHint {
  const target = state.targets[state.aimTarget];
  const area = AREAS[target?.area ?? -1];
  if (!target || !area || target.piecesLeft === 0) return { kind: 'none' };
  const rules = TARGET_RULES[target.kind];
  const stats = getStats(state.levels);
  const left = target.kind === 'drain' ? drainLeftToClean(state, target.area) : 0;
  if (left > 0) return { kind: 'locked', left };
  if (rules.respectsMinStrength && stats.strength < area.minStrength) {
    return { kind: 'weak', strengthLevel: strengthLevelFor(area.minStrength) };
  }
  if (rules.usesBackpack && getFreeSpace(state, stats.capacity) === 0) return { kind: 'full' };
  return { kind: 'use', target: target.kind };
}

export function getCrosshair(state: GameState): Crosshair {
  if (state.finale.stage === 'draining') return 'none';
  if (state.finale.stage === 'plug') return 'pull';
  const hint = getTargetHint(state);
  if (hint.kind === 'none') return 'none';
  return hint.kind === 'full' || hint.kind === 'locked' ? 'full' : 'pull';
}
