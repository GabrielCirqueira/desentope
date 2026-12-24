// A ferramenta de chão, em formas simples até os modelos do tópico 97: cabeça no chão, cabo até o
// canto inferior direito da tela e respingos.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  type PerspectiveCamera,
  Points,
  PointsMaterial,
  type Scene,
  Vector3,
} from 'three';
import { FLOOR_TOOL_VIEW as VIEW } from '../../config/feel';
import { FLOOR_TOOLS, type FloorToolKind } from '../../config/floor-tools';
import type { GameState } from '../../sim/state';

const UP = new Vector3(0, 1, 0);
const grip = new Vector3();
const base = new Vector3();
const along = new Vector3();

function createHeads(scene: Scene): Mesh[] {
  const bristles = new MeshLambertMaterial({ color: VIEW.bristleColor });
  const box = new BoxGeometry(1, 1, 1);
  return FLOOR_TOOLS.map((tool) => {
    const { height, depth, color } = VIEW.heads[tool.kind satisfies FloorToolKind];
    const head = new Mesh(box, new MeshLambertMaterial({ color }));
    head.scale.set(tool.widthMeters, height, depth);
    const under = new Mesh(box, bristles);
    under.scale.set(0.96, VIEW.bristleMeters / height, 0.9);
    under.position.y = -0.5 - VIEW.bristleMeters / height / 2;
    head.add(under);
    head.visible = false;
    scene.add(head);
    return head;
  });
}

/** Gotas reaproveitadas: acabou, a mais antiga volta. */
function createSpray(scene: Scene) {
  const count = VIEW.sprayCount;
  const position = new Float32Array(count * 3).fill(-9);
  const velocity = new Float32Array(count * 4);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  const material = new PointsMaterial({ color: VIEW.sprayColor, size: VIEW.sprayMeters });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);
  let next = 0;
  return {
    emit(x: number, y: number, z: number, spread: number, yaw: number): void {
      const k = next++ % count;
      const side = (Math.random() - 0.5) * spread;
      position.set([x + Math.cos(yaw) * side, y + 0.05, z - Math.sin(yaw) * side], k * 3);
      const jitter = () => (Math.random() - 0.5) * 2;
      velocity.set(
        [jitter() - Math.sin(yaw), 1.2 + Math.random() * 1.8, jitter() - Math.cos(yaw), 0.6],
        k * 4,
      );
    },
    update(dtSeconds: number): void {
      for (let k = 0; k < count; k++) {
        let life = velocity[k * 4 + 3] ?? 0;
        if (life <= 0) continue;
        life -= dtSeconds;
        velocity[k * 4 + 3] = life;
        const fall = (velocity[k * 4 + 1] ?? 0) - VIEW.sprayGravity * dtSeconds;
        velocity[k * 4 + 1] = fall;
        for (let axis = 0; axis < 3; axis++) {
          position[k * 3 + axis] =
            (position[k * 3 + axis] ?? 0) + (velocity[k * 4 + axis] ?? 0) * dtSeconds;
        }
        if (life <= 0) position[k * 3 + 1] = -9;
      }
      (geometry.getAttribute('position') as BufferAttribute).needsUpdate = true;
    },
  };
}

/** Comprou Tamanho: a ferramenta cresce na mão e, se mudou de tipo, entra girando. */
function createGrowth() {
  let width = 0;
  let kind = '';
  let spin = 0;
  return (head: Mesh, level: number, yaw: number, dtSeconds: number): void => {
    const now = FLOOR_TOOLS[level];
    if (now && now.kind !== kind) {
      spin = kind === '' ? 0 : VIEW.growSeconds;
      kind = now.kind;
    }
    spin = Math.max(0, spin - dtSeconds);
    const wanted = now?.widthMeters ?? 1;
    const ease = Math.min(1, dtSeconds / VIEW.growEaseSeconds);
    width = width === 0 ? wanted : width + (wanted - width) * ease;
    head.scale.x = width;
    head.rotation.set(0, yaw + (spin / VIEW.growSeconds) * Math.PI * 2, 0);
  };
}

export function createFloorToolView(scene: Scene, camera: PerspectiveCamera) {
  const heads = createHeads(scene);
  const pole = new Group();
  const stick = new Mesh(
    new BoxGeometry(VIEW.poleMeters, 1, VIEW.poleMeters),
    new MeshLambertMaterial({ color: VIEW.poleColor }),
  );
  stick.position.y = 0.5;
  pole.add(stick);
  scene.add(pole);
  const spray = createSpray(scene);
  let lift = 1;
  const grow = createGrowth();

  let held = false;
  let shown = true;

  return {
    /** A pessoa está com a ferramenta de chão, e não com a mão. */
    isHeld: (): boolean => held,
    setVisible(visible: boolean): void {
      shown = visible;
    },
    update(state: GameState, dtSeconds: number): void {
      const tool = state.floorTool;
      held = tool.equipped;
      const out = tool.equipped && shown;
      const level = Math.min(heads.length - 1, state.levels.size);
      for (const [index, head] of heads.entries()) head.visible = out && index === level;
      pole.visible = out;
      spray.update(dtSeconds);
      const head = heads[level];
      if (!out || !head) return;
      // Parada, a cabeça levanta um pouco; apertou, encosta no mesmo quadro.
      lift = tool.wiping ? 0 : Math.min(1, lift + dtSeconds * VIEW.liftPerSecond);
      head.position.set(tool.x, tool.y + VIEW.hoverMeters + lift * VIEW.liftMeters, tool.z);
      grow(head, level, state.player.yaw, dtSeconds);
      camera.updateMatrixWorld();
      grip.set(VIEW.grip.x, VIEW.grip.y, VIEW.grip.z).applyMatrix4(camera.matrixWorld);
      base.copy(head.position).y += 0.08;
      pole.position.copy(base);
      pole.scale.set(1, base.distanceTo(grip), 1);
      pole.quaternion.setFromUnitVectors(UP, along.copy(grip).sub(base).normalize());
      if (tool.removed <= 0) return;
      for (let i = 0; i < VIEW.sprayPerFrame; i++) {
        spray.emit(tool.x, tool.y, tool.z, head.scale.x, state.player.yaw);
      }
    },
  };
}
