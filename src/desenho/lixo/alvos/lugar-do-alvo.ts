import { Matrix4, Quaternion, Vector3 } from 'three';
import { COAT } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';
import { PILE } from '#configuracao/lixo/tipos-de-alvo';
import { DRAW } from '#configuracao/qualidade/distancia-de-desenho';
import type { QualityPreset } from '#configuracao/qualidade/niveis';
import type { InstancePool } from '#desenho/cena/instancias/reserva-de-instancias';
import type { Pools } from '#desenho/lixo/alvos/reservas-dos-alvos';
import type { PileShape } from '#desenho/lixo/montes/sensacao-do-monte';
import { createDirtFade, type DirtFade, dirtScale } from '#desenho/lodo/mancha';
import type { Target } from '#regras/lixo/alvos/alvos';
import { isCollapsed } from '#regras/lixo/alvos/alvos';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

export const HIDDEN = 0;
export const FAR = 1;
export const NEAR = 2;

const matrix = new Matrix4();
const position = new Vector3();
const scale = new Vector3();
const rotation = new Quaternion();
const lean = new Quaternion();
const leanAxis = new Vector3();
const shake = new Vector3();
const UP = new Vector3(0, 1, 0);
const RIGHT = new Vector3(1, 0, 0);
/** A sujeira em pé: o decalque deitado, erguido. */
const standUp = new Quaternion().setFromAxisAngle(RIGHT, Math.PI / 2);

/** O que se sabe de cada alvo desde o último quadro. */
export interface Tracking {
  data: RegionData;
  targets: readonly Target[];
  /** Peças que o alvo tinha ao começar, para o monte murchar. */
  total: Int32Array;
  mode: Uint8Array;
  wantNear: Uint8Array;
  lastPieces: Int32Array;
  lastWater: Float32Array;
  /** Quanto do monte já aparecia lavado. */
  lastWash: Float32Array;
  /** Onde o solto foi escrito, para ele ser reescrito quando a varredura o move. */
  lastX: Float32Array;
  lastZ: Float32Array;
  /** Para onde cada monte foi puxado, para tombar para esse lado. */
  towardX: Float32Array;
  towardZ: Float32Array;
  /** Segundos desde o começo, para o tremor dos objetos grandes. */
  time: number;
  /** Manchas que acabaram de sair e estão sumindo. */
  fade: DirtFade;
  cursor: number;
}

export function track(data: RegionData, targets: readonly Target[]): Tracking {
  return {
    data,
    targets,
    total: Int32Array.from(targets, (t) => t.pieces),
    mode: new Uint8Array(targets.length),
    wantNear: new Uint8Array(targets.length),
    lastPieces: new Int32Array(targets.length).fill(-1),
    lastWater: new Float32Array(targets.length).fill(Number.NaN),
    lastWash: new Float32Array(targets.length),
    towardX: new Float32Array(targets.length),
    towardZ: new Float32Array(targets.length),
    time: 0,
    fade: createDirtFade(),
    lastX: Float32Array.from(targets, (t) => t.x),
    lastZ: Float32Array.from(targets, (t) => t.z),
    cursor: 0,
  };
}

export const pick = (pair: Pools, mode: number): InstancePool | null =>
  mode === NEAR ? pair.near : mode === FAR ? pair.far : null;

/** Dentro da distância o modelo normal; a folga evita piscar na borda. */
export function wantsNear(preset: QualityPreset, was: boolean, distance: number): boolean {
  const normal = preset.normalDrawMeters;
  if (normal <= 0) return false;
  return distance < (was ? normal + DRAW.hysteresisMeters : normal);
}

/** O que falta do alvo, de 0 a 1, em relação ao que ele tinha ao começar. */
export function remaining(track: Tracking, index: number, target: Target): number {
  const initial = track.total[index] ?? 1;
  return initial > 0 ? target.piecesLeft / initial : 0;
}

export const isLeafPile = (target: Target): boolean =>
  target.kind === 'pile' && (target.model?.startsWith('leaves') ?? false);

/** O solto boia na linha da água; o monte de folhas também, um pouco afundado. */
function heightOn(target: Target, water: number): number {
  if (target.floats) return Math.max(target.y, water);
  return isLeafPile(target) ? Math.max(target.y, water - FEEL.pile.leafSinkMeters) : target.y;
}

/** A cada leva perdida o monte tomba mais um pouco para quem puxa, e fica assim. */
function tiltByQuarter(track: Tracking, index: number, fraction: number): void {
  const x = track.towardX[index] ?? 0;
  const z = track.towardZ[index] ?? 0;
  const fallen = Math.floor((1 - fraction) * PILE.falls + 0.001);
  if (fallen <= 0 || (x === 0 && z === 0)) return;
  lean.setFromAxisAngle(leanAxis.set(z, 0, -x), -fallen * FEEL.pile.quarterTiltRadians);
  rotation.premultiply(lean);
}

/** Até onde a lama ainda cobre o monte: desce do topo ao chão enquanto se lava. */
const coatMeters = (target: Target, topMeters: number): number =>
  target.wash === 0
    ? COAT.fullMeters
    : Math.max(0, topMeters * (1 - target.wash) - (target.wash >= 1 ? 1 : 0));

export function place(
  track: Tracking,
  index: number,
  pool: InstancePool,
  water: number,
  shape: PileShape | null,
): void {
  const target = track.targets[index];
  if (!target) return;
  // Um monte em movimento usa o tamanho suavizado; parado, o que falta de verdade.
  const f = shape ? shape.fraction : remaining(track, index, target);
  const pile = target.kind === 'pile';
  // A sujeira encolhe das bordas para o centro; a que acabou de sair some em 0,3 s.
  const wash =
    target.kind === 'dirt' ? (track.fade.scale(index) ?? dirtScale(target, track.data)) : 1;
  const width = pile ? DRAW.pileMinWidthScale + (1 - DRAW.pileMinWidthScale) * f : wash;
  // Desabado: o que sobrou fica espalhado, baixo.
  const flat = isCollapsed(target) ? FEEL.pile.collapsedHeight : 1;
  const grown = DRAW.pileMinHeightScale + (1 - DRAW.pileMinHeightScale) * f;
  const height = pile ? grown * flat : wash;
  position.set(target.x, heightOn(target, water), target.z);
  if (shape) position.add(shake.set(shape.shakeX, 0, shape.shakeZ));
  rotation.setFromAxisAngle(UP, target.rotationY);
  // O balanço inclina o monte para o lado da puxada, em volta de um eixo na horizontal.
  if (shape && shape.lean !== 0) {
    lean.setFromAxisAngle(leanAxis.set(shape.dirZ, 0, -shape.dirX), shape.lean);
    rotation.premultiply(lean);
  }
  if (pile) tiltByQuarter(track, index, f);
  // A sujeira em pé é o decalque deitado, erguido de frente para onde ela aponta.
  if (target.upright) rotation.multiply(standUp);
  scale.set(width, height, width);
  pool.put(index, matrix.compose(position, rotation, scale));
  if (pile) pool.setCoat(index, coatMeters(target, pool.heightMeters * height));
  track.lastWash[index] = target.wash;
}
