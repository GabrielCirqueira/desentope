// Machado e marreta (F05): o golpe tem tempo de subir e de descer, e só tira quando encosta.
import { type GariToolId, GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import type { GameState } from '#regras/partida/estado';

export type SwingTool = 'axe' | 'sledgehammer';

export interface SwingState {
  /** Machado: segundos desde o começo da machadada; -1 parado. */
  chopSeconds: number;
  /** Marreta: o quanto já subiu, de 0 a 1. */
  lift: number;
  /** Marreta: segundos de queda; -1 quando não está caindo. */
  dropSeconds: number;
}

export const createSwing = (): SwingState => ({ chopSeconds: -1, lift: 0, dropSeconds: -1 });

export const isSwingTool = (tool: GariToolId | null): tool is SwingTool =>
  tool === 'axe' || tool === 'sledgehammer';

export function resetSwing(swing: SwingState): void {
  swing.chopSeconds = -1;
  swing.lift = 0;
  swing.dropSeconds = -1;
}

/**
 * A força de um golpe em puxadas comuns: tantas quantas caberiam no tempo dele, e mais um pouco,
 * porque a ferramenta é a própria do material. Assim a Velocidade continua valendo.
 */
const pullsIn = (state: GameState, seconds: number, factor: number): number =>
  getStatsOf(state).pullsPerSecond * seconds * factor;

/** Um clique, uma machadada inteira; segurando, vem outra em seguida. */
function updateAxe(state: GameState, held: boolean, dt: number): number {
  const { swing } = state.gesture;
  const { swingSeconds, hitShare, powerFactor } = GESTURES.axe;
  if (swing.chopSeconds < 0) {
    if (held) swing.chopSeconds = 0;
    return 0;
  }
  const before = swing.chopSeconds;
  swing.chopSeconds += dt;
  const hitAt = swingSeconds * hitShare;
  const hits = before < hitAt && swing.chopSeconds >= hitAt;
  if (swing.chopSeconds >= swingSeconds) swing.chopSeconds = held ? 0 : -1;
  return hits ? pullsIn(state, swingSeconds, powerFactor) : 0;
}

/** Segurar levanta; soltar derruba com a força do quanto subiu. */
function updateSledge(state: GameState, held: boolean, dt: number): number {
  const { swing } = state.gesture;
  const { liftSeconds, dropSeconds, powerFactor } = GESTURES.sledgehammer;
  if (swing.dropSeconds < 0) {
    if (held) swing.lift = Math.min(1, swing.lift + dt / liftSeconds);
    else if (swing.lift > 0) swing.dropSeconds = 0;
    return 0;
  }
  swing.dropSeconds += dt;
  if (swing.dropSeconds < dropSeconds) return 0;
  const pulls = pullsIn(state, liftSeconds + dropSeconds, powerFactor) * swing.lift;
  resetSwing(swing);
  return pulls;
}

/** Anda um passo. Devolve a força da batida que encostou agora, em puxadas, ou 0. */
export function updateSwing(state: GameState, held: boolean, dt: number): number {
  return state.tools.held === 'axe' ? updateAxe(state, held, dt) : updateSledge(state, held, dt);
}
