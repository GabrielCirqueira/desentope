// O jato da mangueira (F06): lava o monte, empurra o que é leve e abre um risco no lodo.

import { GESTURES, TOOL_LEVELS } from '#configuracao/ferramentas/comum/ferramentas';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { CAMERA } from '#configuracao/jogador/camera';
import { TARGET_RADIUS_METERS } from '#configuracao/lixo/espalhamento';
import { getPlazaWaterMeters } from '#regras/agua/agua';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { reachOf } from '#regras/ferramentas/comum/gestos';
import { atLevel, levelOf } from '#regras/ferramentas/comum/marcos-de-nivel';
import { canBeWashed, materialOf } from '#regras/ferramentas/comum/posse-e-troca';
import { canStandAt } from '#regras/jogador/jogador';
import type { Target } from '#regras/lixo/alvos/alvos';
import { collectNearby } from '#regras/lixo/alvos/grade-de-alvos';
import { useByTool } from '#regras/lixo/alvos/usar';
import { pushLoose } from '#regras/lodo/empurrar-soltos';
import { washLine } from '#regras/lodo/escovao';
import { finaleBusy, type GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export interface JetState {
  on: boolean;
  /** Onde a água bate. */
  x: number;
  y: number;
  z: number;
}

export const createJet = (): JetState => ({ on: false, x: 0, y: 0, z: 0 });

const RULES = GESTURES.hose;
const nearby: number[] = [];

/** Há monte neste ponto do jato? Ele para na frente do monte, não no meio. */
function pileAt(state: GameState, x: number, y: number, z: number): boolean {
  for (const index of nearby) {
    const target = state.targets[index];
    if (target?.kind !== 'pile' || target.piecesLeft === 0) continue;
    const near = Math.hypot(target.x - x, target.z - z) < TARGET_RADIUS_METERS.pile * 0.7;
    if (near && y < target.y + RULES.pileTopMeters) return true;
  }
  return false;
}

/** Anda pela linha do olhar até o chão, um monte ou uma parede. */
function castJet(state: GameState): void {
  const { jet, player } = state;
  const data = dataOf(state);
  const reach = reachOf(state);
  const flat = Math.cos(player.pitch);
  const dx = -Math.sin(player.yaw) * flat;
  const dy = Math.sin(player.pitch);
  const dz = -Math.cos(player.yaw) * flat;
  collectNearby(state.targets, player.x, player.z, nearby, reach);
  // Alagada, a água bate na linha da água, onde o lodo boia.
  const water = getPlazaWaterMeters(state);
  const eye = player.y + CAMERA.eyeHeightMeters;
  for (let meters = RULES.stepMeters; meters <= reach; meters += RULES.stepMeters) {
    const x = player.x + dx * meters;
    const y = eye + dy * meters;
    const z = player.z + dz * meters;
    const floor = Math.max(data.ground.heightAt(x, z) ?? player.y, water);
    const wall = y < RULES.wallTopMeters && !canStandAt(data, x, z);
    jet.x = x;
    jet.y = Math.max(y, floor);
    jet.z = z;
    if (wall || y <= floor || pileAt(state, x, y, z)) return;
  }
}

/** O monte sob o jato perde a lama, de cima para baixo. */
function washPile(state: GameState, target: Target, dt: number, events: GameEvent[]): void {
  if (target.wash >= 1) return;
  const level = state.tools.levels.hose ?? 1;
  const speed = 1 + (level - 1) * TOOL_LEVELS.strengthPerLevel;
  target.wash = Math.min(1, target.wash + (dt / RULES.washSeconds) * speed);
  if (target.wash >= 1) events.push({ type: 'pileWashed', target: target.index });
}

/** Folha e garrafa são leves: andam para longe da pessoa enquanto a água bate nelas. */
function pushLight(state: GameState, target: Target, dt: number): void {
  const material = materialOf(target);
  if (material !== 'leaves' && material !== 'bottles') return;
  const { player } = state;
  const meters = RULES.pushMetersPerSecond * dt;
  pushLoose(
    state,
    target,
    target.x - Math.sin(player.yaw) * meters,
    target.z - Math.cos(player.yaw) * meters,
  );
}

/** Tudo que está em volta de onde a água bate; `done` já recebeu a água neste passo. */
function touchTargets(state: GameState, dt: number, events: GameEvent[], done?: Target): void {
  const { jet } = state;
  const level = levelOf(state, 'hose');
  const splash = atLevel(MILESTONES.hose.splashMeters, level);
  const around = level >= MILESTONES.hose.aroundAt;
  collectNearby(state.targets, jet.x, jet.z, nearby);
  for (const index of nearby) {
    const target = state.targets[index];
    if (!target || target === done || target.piecesLeft === 0) continue;
    if (Math.hypot(target.x - jet.x, target.z - jet.z) > splash) continue;
    if (around && canBeWashed(target)) washPile(state, target, dt, events);
    if (target.kind === 'loose') pushLight(state, target, dt);
    if (target.kind === 'dirt') useByTool(state, target, dt, events);
  }
}

/** O lodo que a água leva, de um ponto a outro. */
function washFloor(
  state: GameState,
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  widthMeters: number,
  dtSeconds: number,
): void {
  const strength = getStatsOf(state).strength * RULES.sludgeFactor;
  washLine(state, { fromX, fromZ, toX, toZ, widthMeters, strength, dtSeconds });
}

export function updateJet(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  const { jet } = state;
  const wasOn = jet.on;
  const [fromX, fromZ] = [jet.x, jet.z];
  jet.on = held && state.tools.held === 'hose' && !finaleBusy(state);
  if (!jet.on) return;
  castJet(state);
  const aimed = state.targets[state.aimTarget];
  if (aimed && canBeWashed(aimed)) {
    jet.y = Math.max(jet.y, aimed.y + RULES.pileHitMeters);
    washPile(state, aimed, dt, events);
    if (levelOf(state, 'hose') >= MILESTONES.hose.aroundAt) touchTargets(state, dt, events, aimed);
    if (levelOf(state, 'hose') >= MILESTONES.hose.floorAt)
      washFloor(state, aimed.x, aimed.z, aimed.x, aimed.z, MILESTONES.hose.floorMeters, dt);
    return;
  }
  touchTargets(state, dt, events);
  const ground = dataOf(state).ground.heightAt(jet.x, jet.z);
  const floor = Math.max(ground ?? 0, getPlazaWaterMeters(state));
  if (ground === null || jet.y > floor + RULES.stepMeters) return;
  const width = atLevel(MILESTONES.hose.lineMeters, levelOf(state, 'hose'));
  washFloor(state, wasOn ? fromX : jet.x, wasOn ? fromZ : jet.z, jet.x, jet.z, width, dt);
}
