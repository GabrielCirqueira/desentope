// A ferramenta de chão: cabeça no chão, cabo até o canto inferior direito da tela e respingos.
import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { FLOOR_TOOL_VIEW as VIEW } from '../../config/feel';
import { FLOOR_TOOLS, type FloorToolKind } from '../../config/floor-tools';
import type { GameState } from '../../sim/state';
import { isPrying } from '../hand-tool';
import type { ModelStore } from '../model-loader';
import { createFloorHeads, type FloorHead } from './floor-head';
import { createSpray } from './spray';
import { createToolLag } from './tool-lag';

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

export function createFloorToolView(scene: Scene, camera: PerspectiveCamera, models: ModelStore) {
  const heads = createFloorHeads(scene, models);
  const spray = createSpray(scene);
  const swap = createSwap();
  const place = createToolLag();
  let lift = 1;
  let held = false;
  let shown = true;

  const hideAll = (): void => {
    for (const { head, handle } of heads.values()) {
      head.visible = false;
      if (handle) handle.visible = false;
    }
  };

  return {
    /** A pessoa está com a ferramenta de chão, e não com a mão. */
    isHeld: (): boolean => held,
    setVisible(visible: boolean): void {
      shown = visible;
    },
    update(state: GameState, dtSeconds: number): void {
      const tool = state.floorTool;
      // Abrindo uma loja, as mãos estão no pé de cabra.
      held = tool.equipped && !isPrying(state);
      hideAll();
      spray.update(dtSeconds);
      const pose = swap(Math.min(FLOOR_TOOLS.length - 1, state.levels.size), dtSeconds);
      const part = heads.get(pose.kind);
      if (!held || !shown || !part) return;
      const { head, handle, modelWidthMeters } = part;
      head.visible = true;
      if (handle) handle.visible = true;
      // Parada, a cabeça levanta um pouco; apertou, encosta no mesmo quadro.
      lift = tool.wiping ? 0 : Math.min(1, lift + dtSeconds * VIEW.liftPerSecond);
      head.position.y = tool.y + VIEW.hoverMeters + lift * VIEW.liftMeters;
      place(head, state, pose.spin, dtSeconds);
      head.scale.set((pose.widthMeters / modelWidthMeters) * pose.scale, pose.scale, pose.scale);
      aimHandle(part, camera);
      if (tool.removed <= 0) return;
      for (let i = 0; i < VIEW.sprayPerFrame; i++) {
        spray.emit(tool.x, tool.y, tool.z, pose.widthMeters, state.player.yaw);
      }
    },
  };
}
