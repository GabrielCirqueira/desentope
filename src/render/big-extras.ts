// Notas do piano, bolas da sinuca e papéis do arquivo (F28). Cada um é uma instância só, criada na
// carga; nada nasce no meio da partida.
import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  DoubleSide,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  RingGeometry,
  type Scene,
  SphereGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BIG_EFFECTS } from '#configuracao/lixo/tipos-de-alvo';
import { BIG_SHOW } from '#configuracao/objetos-grandes/espetaculo';
import { getPlazaWaterMeters } from '#regras/agua/agua';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

const dummy = new Object3D();
const tint = new Color();

type Pose = (i: number, seconds: number) => void;

function createShow(
  scene: Scene,
  geometry: BufferGeometry,
  material: MeshBasicMaterial,
  count: number,
  lifeSeconds: number,
  pose: Pose,
) {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.visible = false;
  mesh.frustumCulled = false;
  scene.add(mesh);
  const origin = { x: 0, y: 0, z: 0 };
  let time = lifeSeconds;
  return {
    mesh,
    origin,
    running: () => time < lifeSeconds,
    start(x: number, y: number, z: number): void {
      Object.assign(origin, { x, y, z });
      time = 0;
      mesh.visible = true;
    },
    update(dtSeconds: number): void {
      if (!mesh.visible) return;
      time += dtSeconds;
      for (let i = 0; i < count; i++) {
        dummy.scale.setScalar(1);
        dummy.rotation.set(0, 0, 0);
        pose(i, time);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = time < lifeSeconds;
    },
    dispose(): void {
      scene.remove(mesh);
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}

/** Uma colcheia: a cabeça, a haste e a bandeirola. */
function noteGeometry(size: number): BufferGeometry {
  const head = new SphereGeometry(size * 0.3, 10, 8);
  head.scale(1.2, 0.85, 1);
  const stem = new BoxGeometry(size * 0.08, size, size * 0.08);
  stem.translate(size * 0.3, size * 0.5, 0);
  const flag = new BoxGeometry(size * 0.35, size * 0.14, size * 0.08);
  flag.translate(size * 0.45, size * 0.93, 0);
  return mergeGeometries([head, stem, flag]);
}

function createNotes(scene: Scene) {
  const { count, seconds, riseMeters, fromMeters, spreadMeters, sizeMeters, color } =
    BIG_SHOW.notes;
  const material = new MeshBasicMaterial({ color });
  const show = createShow(scene, noteGeometry(sizeMeters), material, count, seconds, (i, time) => {
    const share = time / seconds;
    const side = (i - (count - 1) / 2) * spreadMeters;
    const lag = Math.max(0, share - i * 0.12);
    dummy.position.set(
      show.origin.x + side + Math.sin(time * 6 + i) * 0.06,
      show.origin.y + fromMeters + lag * riseMeters,
      show.origin.z,
    );
    dummy.rotation.z = Math.sin(time * 5 + i * 2) * 0.25;
  });
  return show;
}

function createBalls(scene: Scene) {
  const { count, seconds, radiusMeters, fromMeters, metersPerSecond, drag, colors } =
    BIG_SHOW.balls;
  const geometry = new SphereGeometry(radiusMeters, 12, 8);
  const material = new MeshBasicMaterial({ color: 0xffffff });
  const show = createShow(scene, geometry, material, count, seconds, (i, time) => {
    const angle = i * 2.4;
    const rolled = (metersPerSecond * (0.7 + (i % 3) * 0.3) * (1 - Math.exp(-drag * time))) / drag;
    // Saem da altura do tampo, caem e rolam.
    const fall = Math.max(radiusMeters, fromMeters - 4.9 * time * time);
    dummy.position.set(
      show.origin.x + Math.cos(angle) * (0.3 + rolled),
      show.origin.y + fall,
      show.origin.z + Math.sin(angle) * (0.3 + rolled),
    );
    dummy.rotation.set(rolled / radiusMeters, angle, 0);
    if (time > seconds - 0.5) dummy.scale.setScalar((seconds - time) * 2);
  });
  for (let i = 0; i < count; i++) {
    show.mesh.setColorAt(i, tint.setHex(colors[i % colors.length] ?? 0xffffff));
  }
  return show;
}

function createPapers(scene: Scene) {
  const p = BIG_SHOW.papers;
  const geometry = new PlaneGeometry(p.widthMeters, p.heightMeters);
  const material = new MeshBasicMaterial({ color: p.color, side: DoubleSide });
  const show = createShow(scene, geometry, material, p.count, p.seconds, (i, time) => {
    const angle = i * 2.4;
    const up = p.upMetersPerSecond * (0.7 + (i % 4) * 0.15);
    const rising = Math.min(time, up / p.gravity);
    const top = p.fromMeters + up * rising - 0.5 * p.gravity * rising * rising;
    const y = Math.max(p.floorMeters, top - p.fallMetersPerSecond * (time - rising));
    const flying = y > p.floorMeters;
    const away = p.outMetersPerSecond * Math.min(time, 1.2);
    const sway = flying ? Math.sin(time * p.swayHertz * Math.PI * 2 + i) * p.swayMeters : 0;
    dummy.position.set(
      show.origin.x + Math.cos(angle) * away + sway,
      show.origin.y + y + i * 0.001,
      show.origin.z + Math.sin(angle) * away,
    );
    dummy.rotation.set(flying ? Math.sin(time * 5 + i) : -Math.PI / 2, 0, angle);
    if (time > p.seconds - 0.5) dummy.scale.setScalar((p.seconds - time) * 2);
  });
  return show;
}

/** A água da caixa: ondas que abrem até o raio que ela lava. */
function createSpill(scene: Scene) {
  const { rings, seconds, openSeconds, color, opacity, liftMeters, gapShare } = BIG_SHOW.spill;
  const geometry = new RingGeometry(0.55, 1, 40);
  geometry.rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const show = createShow(scene, geometry, material, rings, seconds, (i, time) => {
    const open = Math.min(1, Math.max(0, time / openSeconds - i * gapShare));
    dummy.position.set(show.origin.x, show.origin.y + liftMeters * (i + 1), show.origin.z);
    dummy.scale.setScalar(Math.max(0.001, open * BIG_EFFECTS.waterTankWashMeters));
    material.opacity = opacity * Math.min(1, (seconds - time) * 1.5);
  });
  return show;
}

export function createBigExtras(scene: Scene) {
  const notes = createNotes(scene);
  const balls = createBalls(scene);
  const papers = createPapers(scene);
  const spill = createSpill(scene);
  const byModel: Record<string, typeof notes | undefined> = {
    'water-tank': spill,
    piano: notes,
    'pool-table': balls,
    'filing-cabinet': papers,
  };
  let quietUntil = 0;
  let clock = 0;
  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'bigReleased' && event.type !== 'targetHit') return;
      const target = state.targets[event.target];
      const show = byModel[target?.model ?? ''];
      if (!target || !show) return;
      // Só o piano reage a cada tranco; os outros, quando saem.
      if (event.type === 'targetHit' && (show !== notes || clock < quietUntil)) return;
      quietUntil = clock + BIG_SHOW.notes.gapSeconds;
      // Com o chão alagado, as coisas caem na água, e não debaixo dela.
      show.start(target.x, Math.max(target.y, getPlazaWaterMeters(state)), target.z);
    },
    update(dtSeconds: number): void {
      clock += dtSeconds;
      notes.update(dtSeconds);
      balls.update(dtSeconds);
      papers.update(dtSeconds);
      spill.update(dtSeconds);
    },
    dispose(): void {
      notes.dispose();
      balls.dispose();
      papers.dispose();
      spill.dispose();
    },
  };
}
