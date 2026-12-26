// A ferramenta de chão: cabeça no chão, cabo até o canto inferior direito da tela e respingos.

import { type Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { TOOL_VIEW } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { FLOOR_TOOL_VIEW as VIEW } from '#configuracao/lixo/sensacao-da-puxada';
import { FLOOR_TOOL, FLOOR_TOOLS, type FloorToolKind } from '#configuracao/lodo/escovoes';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createSpray } from '#desenho/efeitos/gotas';
import { isPrying } from '#desenho/ferramentas/comum/modelo-na-mao';
import { createToolLag } from '#desenho/ferramentas/comum/peso-da-ferramenta';
import { createFloorHeads, type FloorHead } from '#desenho/lodo/cabeca-do-escovao';
import { createEdgeFoam } from '#desenho/lodo/espuma-da-borda';
import type { GameState } from '#regras/partida/estado';
import { isPlanting } from '#regras/reabertura/consertos';

const UP = new Vector3(0, 1, 0);
const grip = new Vector3();
const socket = new Vector3();
const along = new Vector3();

/** A largura nova chega depressa, mas não de um quadro para o outro. */
function easeWidth(width: number, wanted: number, dtSeconds: number): number {
  if (width === 0) return wanted;
  return width + (wanted - width) * Math.min(1, dtSeconds / VIEW.growEaseSeconds);
}

/** Que ferramenta se vê, com que tamanho: na troca, a velha encolhe e a nova entra girando. */
function createSwap() {
  let current: FloorToolKind | null = null;
  let leaving: FloorToolKind | null = null;
  let left = 0;
  let width = 0;
  const pose = { kind: 'brush' as FloorToolKind, widthMeters: 1, scale: 1, spin: 0 };
  return (level: number, dtSeconds: number) => {
    const now = FLOOR_TOOLS[level] ?? { kind: 'brush' as const, widthMeters: 1 };
    if (now.kind !== current) {
      leaving = current;
      current = now.kind;
      left = leaving ? VIEW.shrinkSeconds + VIEW.spinSeconds : 0;
    }
    left = Math.max(0, left - dtSeconds);
    const shrinking = left > VIEW.spinSeconds && leaving !== null;
    width = easeWidth(width, now.widthMeters, dtSeconds);
    pose.kind = shrinking && leaving ? leaving : now.kind;
    pose.widthMeters = width;
    pose.scale = shrinking ? (left - VIEW.spinSeconds) / VIEW.shrinkSeconds : 1;
    pose.spin = shrinking ? 0 : (left / VIEW.spinSeconds) * Math.PI * 2;
    return pose;
  };
}

/** O cabo sai do encaixe da cabeça e estica até a mão. */
function aimHandle(part: FloorHead, camera: PerspectiveCamera): void {
  const { head, handle } = part;
  if (!handle) return;
  camera.updateMatrixWorld();
  grip.set(VIEW.grip.x, VIEW.grip.y, VIEW.grip.z).applyMatrix4(camera.matrixWorld);
  head.updateMatrixWorld();
  socket.copy(part.socket).applyMatrix4(head.matrixWorld);
  handle.position.copy(socket);
  handle.scale.set(1, socket.distanceTo(grip), 1);
  handle.quaternion.setFromUnitVectors(UP, along.copy(grip).sub(socket).normalize());
}

/**
 * O quanto o Escovão está na mão, de 0 a 1. Ele desce na primeira metade da troca; entrando, espera
 * a outra ferramenta descer e sobe na segunda.
 */
function createReady() {
  const half = TOOL_VIEW.swapSeconds / 2;
  let seconds = 0;
  return (held: boolean, dtSeconds: number): number => {
    if (held) seconds = Math.min(2 * half, Math.max(0, seconds) + dtSeconds);
    else seconds = Math.max(0, Math.min(2 * half, seconds) - dtSeconds);
    return Math.max(0, seconds - half) / half;
  };
}

type Pose = ReturnType<ReturnType<typeof createSwap>>;

/** Alargada só na largura; a gigante, também mais baixa, para não cobrir a mira. */
function shape(head: Object3D, pose: Pose, modelWidthMeters: number): void {
  const tall = pose.kind === 'machine' ? FLOOR_TOOL.giant.heightShare : 1;
  const wide = pose.widthMeters / modelWidthMeters;
  head.scale.set(wide * pose.scale, tall * pose.scale, pose.scale);
}

/** A altura da cabeça sobre o chão; `lift` é o quanto está levantada, de 0 a 1. */
const hover = (kind: FloorToolKind, lift: number): number =>
  VIEW.hoverMeters + lift * (kind === 'machine' ? FLOOR_TOOL.giant.liftMeters : VIEW.liftMeters);

/** No meio da troca, a cabeça está entre o lugar dela e os pés da pessoa. */
function stow(head: Object3D, { player }: GameState, ready: number): void {
  const share = VIEW.stowedShare + (1 - VIEW.stowedShare) * ready;
  head.position.x = player.x + (head.position.x - player.x) * share;
  head.position.z = player.z + (head.position.z - player.z) * share;
  head.position.y -= VIEW.stowedMeters * (1 - ready);
}

export function createFloorToolView(scene: Scene, camera: PerspectiveCamera, models: ModelStore) {
  const heads = createFloorHeads(scene, models);
  const spray = createSpray(scene);
  const foam = createEdgeFoam(scene);
  const swap = createSwap();
  const place = createToolLag();
  let lift = 1;
  let shown = true;
  const readyShare = createReady();

  const hideAll = (): void => {
    for (const { head, handle } of heads.values()) {
      head.visible = false;
      if (handle) handle.visible = false;
    }
  };

  return {
    setVisible(visible: boolean): void {
      shown = visible;
    },
    update(state: GameState, dtSeconds: number): void {
      const tool = state.floorTool;
      // Abrindo uma loja, as mãos estão no pé de cabra.
      const held = tool.equipped && !isPrying(state) && !isPlanting(state) && !state.toys.ride;
      const ready = readyShare(held, dtSeconds);
      hideAll();
      foam.hide();
      spray.update(dtSeconds);
      const pose = swap(Math.min(FLOOR_TOOLS.length - 1, state.levels.size), dtSeconds);
      const part = heads.get(pose.kind);
      if (ready <= 0 || !shown || !part) return;
      const { head, handle, modelWidthMeters } = part;
      head.visible = true;
      if (handle) handle.visible = true;
      // Parada, a cabeça levanta um pouco; apertou, encosta no mesmo quadro.
      lift = tool.wiping ? 0 : Math.min(1, lift + dtSeconds * VIEW.liftPerSecond);
      place(head, state, pose.spin, dtSeconds);
      shape(head, pose, modelWidthMeters);
      head.position.y = tool.y + hover(pose.kind, lift);
      if (ready < 1) stow(head, state, ready);
      aimHandle(part, camera);
      part.setLevel(state.levels.size + 1);
      foam.update(state, dtSeconds);
      if (tool.removed <= 0) return;
      for (let i = 0; i < VIEW.sprayPerFrame; i++) {
        spray.emit(tool.x, tool.y, tool.z, pose.widthMeters, state.player.yaw);
      }
    },
  };
}
