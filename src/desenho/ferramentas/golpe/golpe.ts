// O machado e a marreta: o golpe na mão e a peça que racha, tomba e quebra na frente do monte.
import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { SWING_VIEW } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import type { PoseOffset } from '#configuracao/ferramentas/pa/pa-na-tela';
import { TARGET_RADIUS_METERS } from '#configuracao/lixo/espalhamento';
import { TARGET_RULES } from '#configuracao/lixo/tipos-de-alvo';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { HandOffset } from '#desenho/ferramentas/comum/comportamento';
import type { ToolView } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { type Breakable, createBreakable } from '#desenho/ferramentas/golpe/peca-que-quebra';
import { mixPose } from '#desenho/ferramentas/pa/pa';
import { getPlazaWaterMeters } from '#regras/agua/agua';
import { materialOf, toolTakes } from '#regras/ferramentas/comum/posse-e-troca';
import { isSwingTool, type SwingTool } from '#regras/ferramentas/golpe/golpe';
import { isCollapsed, type Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

type PieceId = keyof typeof SWING_VIEW.pieces;
const PIECE_IDS = Object.keys(SWING_VIEW.pieces) as PieceId[];
const REST: PoseOffset = { move: [0, 0, 0], tilt: [0, 0, 0] };
const toward = new Vector3();

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Machado: sobe devagar, desce rápido até encostar e volta. */
function poseAxe(seconds: number, out: HandOffset): void {
  const { raised, struck } = SWING_VIEW.poses.axe;
  const t = Math.max(0, seconds) / GESTURES.axe.swingSeconds;
  const { raiseShare } = SWING_VIEW;
  const { hitShare } = GESTURES.axe;
  if (t < raiseShare) mixPose(REST, raised, smooth(t / raiseShare), out);
  else if (t < hitShare) {
    const fall = (t - raiseShare) / (hitShare - raiseShare);
    mixPose(raised, struck, fall * fall, out);
  } else mixPose(struck, REST, smooth((t - hitShare) / (1 - hitShare)), out);
}

function poseSledge(lift: number, drop: number, recover: number, out: HandOffset): void {
  const { raised, struck } = SWING_VIEW.poses.sledgehammer;
  if (drop >= 0) {
    const t = Math.min(1, drop / GESTURES.sledgehammer.dropSeconds);
    mixPose(raised, struck, t * t, out);
  } else if (lift > 0) mixPose(REST, raised, smooth(lift), out);
  else mixPose(struck, REST, smooth(Math.min(1, recover / SWING_VIEW.recoverSeconds)), out);
}

/** A peça que se vê quebrar neste alvo, ou nula. */
function pieceOf(state: GameState, target: Target | undefined): PieceId | null {
  if (target?.kind !== 'pile' || target.piecesLeft === 0 || isCollapsed(target)) return null;
  if (!isSwingTool(state.tools.held) || !toolTakes(state.tools.held, target)) return null;
  const material = materialOf(target);
  return material === 'wood' || material === 'concrete' ? material : null;
}

/** Quanto da peça da vez já cedeu, de 0 a 1. */
function progressOf(state: GameState, target: Target): number {
  const resistance =
    (dataOf(state).areas[target.area]?.resistance ?? 1) * TARGET_RULES.pile.resistanceFactor;
  return Math.min(1, target.damage / resistance);
}

/** As duas peças prontas, escondidas, e a que está caindo em pedaços. */
function createPieces(scene: Scene, camera: PerspectiveCamera, models: ModelStore) {
  const pieces = new Map<PieceId, Breakable>();
  for (const id of PIECE_IDS) {
    const spec = SWING_VIEW.pieces[id];
    const piece = createBreakable(models.getModel(spec.model), spec);
    piece.whole.visible = false;
    piece.debris.visible = false;
    piece.whole.rotation.order = 'YXZ';
    scene.add(piece.whole, piece.debris);
    pieces.set(id, piece);
  }
  const impact = new Vector3();
  let broken: Breakable | null = null;
  let brokenSeconds = 0;
  let grown = 0;
  let tilt = 0;

  /** A peça fica entre a pessoa e o monte, de frente para ela. */
  function stand(state: GameState, target: Target, id: PieceId, dtSeconds: number): void {
    const piece = pieces.get(id);
    if (!piece) return;
    toward.set(camera.position.x - target.x, 0, camera.position.z - target.z);
    const away = toward.length();
    toward.normalize();
    const reach = Math.min(TARGET_RADIUS_METERS.pile * SWING_VIEW.frontShare, away / 2);
    const x = target.x + toward.x * reach;
    const z = target.z + toward.z * reach;
    const ground = dataOf(state).ground.heightAt(x, z) ?? target.y;
    const water = getPlazaWaterMeters(state) - SWING_VIEW.sinkMeters;
    const progress = progressOf(state, target);
    const wanted = id === 'wood' ? progress * SWING_VIEW.maxTiltRadians : 0;
    tilt += (wanted - tilt) * (1 - Math.exp(-dtSeconds / SWING_VIEW.tiltSeconds));
    grown = Math.min(1, grown + dtSeconds / SWING_VIEW.growSeconds);
    piece.whole.position.set(x, Math.max(ground, water), z);
    piece.whole.rotation.set(0, Math.atan2(toward.x, toward.z), tilt);
    piece.whole.scale.setScalar(smooth(grown));
    piece.setCracks(progress);
    impact.copy(piece.whole.position);
    impact.y += SWING_VIEW.pieces[id].strikeMeters;
  }

  function reset(): void {
    grown = 0;
    tilt = 0;
  }

  return {
    impact,
    /** Mudou de alvo: a peça nova cresce do zero. */
    reset,
    show(state: GameState, target: Target | undefined, dtSeconds: number): void {
      const shown = pieceOf(state, target);
      for (const [id, piece] of pieces) piece.whole.visible = id === shown;
      if (shown && target) stand(state, target, shown, dtSeconds);
    },
    breakNow(id: PieceId): void {
      const piece = pieces.get(id);
      if (!piece) return;
      if (broken) broken.debris.visible = false;
      broken = piece;
      brokenSeconds = 0;
      piece.debris.position.copy(piece.whole.position);
      piece.debris.rotation.set(0, piece.whole.rotation.y, 0);
      piece.debris.visible = true;
      reset();
    },
    fall(dtSeconds: number): void {
      if (!broken) return;
      brokenSeconds += dtSeconds;
      broken.fall(brokenSeconds);
      if (brokenSeconds < SWING_VIEW.breakSeconds) return;
      broken.debris.visible = false;
      broken = null;
    },
  };
}

export function createSwingView(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
  tool: ToolView,
  /** Lascas e tremor, no ponto da batida. */
  onStrike: (tool: SwingTool, at: Vector3) => void,
) {
  const pieces = createPieces(scene, camera, models);
  let recover: number = SWING_VIEW.recoverSeconds;
  let shownTarget = -1;

  function pose(state: GameState): void {
    const offset = tool.handOffset();
    const { swing } = state.gesture;
    if (!offset) return;
    if (state.tools.held === 'axe') poseAxe(swing.chopSeconds, offset);
    if (state.tools.held === 'sledgehammer')
      poseSledge(swing.lift, swing.dropSeconds, recover, offset);
  }

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'swingStruck') return;
      recover = 0;
      const target = state.targets[event.target];
      const id = target ? materialOf(target) : null;
      if ((id !== 'wood' && id !== 'concrete') || shownTarget !== event.target) return;
      onStrike(event.tool, pieces.impact);
      if (event.pieces > 0) pieces.breakNow(id);
    },
    update(state: GameState, dtSeconds: number): void {
      recover += dtSeconds;
      pose(state);
      if (state.aimTarget !== shownTarget) {
        shownTarget = state.aimTarget;
        pieces.reset();
      }
      pieces.show(state, state.targets[state.aimTarget], dtSeconds);
      pieces.fall(dtSeconds);
    },
  };
}
