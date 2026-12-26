// A praça voltando à vida: flores e luminárias por área; pássaros, fonte e borboletas pelo total.
// Tudo sai do estado: um jogo salvo abre já com o que ele tinha.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  type Scene,
  SphereGeometry,
  Vector3,
} from 'three';
import { REVIVAL as R } from '#configuracao/lixo/area-quase-limpa';
import { AREA_CENTERS } from '#configuracao/lixo/espalhamento';
import { REPAIRS } from '#configuracao/reabertura/consertos';
import { type LayoutItem, PLAZA_BASE } from '#configuracao/regioes/mapa';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { REVIVAL_UNIFORMS } from '#desenho/praca/copas-que-voltam';
import { isAreaCleared } from '#regras/lixo/areas/areas';
import type { GameState } from '#regras/partida/estado';
import { getCleanPercent } from '#regras/partida/progresso';

const matrix = new Matrix4();
const position = new Vector3();
const scale = new Vector3();
const turn = new Quaternion();
const UP = new Vector3(0, 1, 0);
const color = new Color();
const TAU = Math.PI * 2;
const spread = (i: number): number => (i * 0.618_034) % 1;

function areaOf(x: number, z: number): number {
  let best = 0;
  let distance = Number.POSITIVE_INFINITY;
  for (const [area, [cx, cz]] of AREA_CENTERS.entries()) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < distance) [best, distance] = [area, d];
  }
  return best;
}

const named = (item: LayoutItem, names: readonly string[]): boolean =>
  names.includes(item.model.split('/').pop() ?? item.model);

/** Vai de onde está até `goal` em `changeSeconds`; na primeira vez, direto (jogo aberto). */
function createEase(size: number) {
  const value = new Float32Array(size);
  let fresh = true;
  return {
    value,
    step(goal: (i: number) => number, dtSeconds: number): void {
      const max = fresh ? 1 : dtSeconds / R.changeSeconds;
      for (let i = 0; i < size; i++) {
        value[i] = (value[i] ?? 0) + Math.max(-max, Math.min(max, goal(i) - (value[i] ?? 0)));
      }
      fresh = false;
    },
  };
}

function pool(scene: Scene, geometry: BufferGeometry, material: MeshBasicMaterial, count: number) {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  return mesh;
}

function commit(mesh: InstancedMesh, visible: boolean): void {
  mesh.visible = visible;
  mesh.instanceMatrix.needsUpdate = true;
}

/** Flores em volta das peças do mapa, na área de cada uma. */
function createFlowers(scene: Scene) {
  const f = R.flowers;
  const anchors = PLAZA_BASE.items.filter((item) => named(item, f.anchors));
  const count = anchors.length * f.perAnchor;
  const mesh = pool(
    scene,
    new CircleGeometry(f.sizeMeters, 6).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ side: DoubleSide }),
    count,
  );
  for (let i = 0; i < count; i++)
    mesh.setColorAt(i, color.setHex(f.colors[i % f.colors.length] ?? 0));
  let written = -1;
  return (alive: Float32Array): void => {
    const sum = alive.reduce((total, value) => total + value, 0);
    if (sum === written) return;
    written = sum;
    for (let i = 0; i < count; i++) {
      const anchor = anchors[Math.floor(i / f.perAnchor)];
      if (!anchor) continue;
      const [x, y, z] = anchor.position;
      const angle = spread(i) * TAU;
      const radius = f.ringMeters * (0.5 + spread(i * 7 + 3));
      position.set(
        x + Math.cos(angle) * radius,
        y + f.heightMeters * spread(i * 3 + 1),
        z + Math.sin(angle) * radius,
      );
      scale.setScalar(alive[areaOf(x, z)] ?? 0);
      mesh.setMatrixAt(i, matrix.compose(position, turn.identity(), scale));
    }
    commit(mesh, sum > 0);
  };
}

/** O brilho em cada poste, aceso quando a área dele está pronta (ou a praça toda). */
const LAMP_REPAIR = REPAIRS.findIndex((item) => item.whole === 'lamp-post');

function createLamps(scene: Scene) {
  const l = R.lamps;
  const lamps = PLAZA_BASE.items.filter((item) => named(item, [l.model]));
  const mesh = pool(
    scene,
    new SphereGeometry(l.radiusMeters, 10, 8),
    new MeshBasicMaterial({
      color: l.color,
      transparent: true,
      opacity: l.opacity,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
    lamps.length,
  );
  let written = -1;
  const post = REPAIRS.find((item) => item.whole === l.model) ?? { x: 0, z: 0 };
  return (alive: Float32Array, finished: number, mended: boolean): void => {
    const sum = alive.reduce((total, value) => total + value, finished * 100 + (mended ? 1000 : 0));
    if (sum === written) return;
    written = sum;
    for (const [i, lamp] of lamps.entries()) {
      const [x, y, z] = lamp.position;
      const lit = Math.max(finished, alive[areaOf(x, z)] ?? 0);
      // O poste consertado acende os da área dele, mais fortes (tópico 165).
      const boosted = mended && areaOf(x, z) === areaOf(post.x, post.z);
      scale.setScalar(boosted ? Math.max(1, lit) * l.boost : lit);
      mesh.setMatrixAt(
        i,
        matrix.compose(position.set(x, y + l.headMeters, z), turn.identity(), scale),
      );
    }
    commit(mesh, sum > 0);
  };
}

/** Duas asas em V: serve para o pássaro e para a borboleta. */
function wings(span: number): BufferGeometry {
  const geometry = new BufferGeometry();
  const half = span / 2;
  const points = [
    0,
    0,
    -span * 0.18,
    0,
    0,
    span * 0.18,
    -half,
    0,
    0,
    0,
    0,
    span * 0.18,
    0,
    0,
    -span * 0.18,
    half,
    0,
    0,
  ];
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  return geometry;
}

function createBirds(scene: Scene) {
  const b = R.birds;
  const mesh = pool(
    scene,
    wings(b.spanMeters),
    new MeshBasicMaterial({ color: b.color, side: DoubleSide }),
    b.count,
  );
  return (amount: number, time: number): void => {
    if (amount <= 0 && !mesh.visible) return;
    for (let i = 0; i < b.count; i++) {
      const angle = spread(i) * TAU + time * b.turnsPerSecond * TAU * (0.8 + spread(i * 5) * 0.4);
      const radius = b.radiusMeters * (0.55 + spread(i * 3) * 0.45);
      position.set(
        Math.cos(angle) * radius,
        b.heightMeters + spread(i * 11) * 4,
        Math.sin(angle) * radius - 4,
      );
      const flap = 0.4 + 0.6 * Math.abs(Math.sin(time * b.flapsPerSecond * Math.PI + i));
      scale.set(flap * amount, amount, amount);
      mesh.setMatrixAt(i, matrix.compose(position, turn.setFromAxisAngle(UP, -angle), scale));
    }
    commit(mesh, amount > 0);
  };
}

function createButterflies(scene: Scene) {
  const b = R.butterflies;
  const anchors = PLAZA_BASE.items.filter((item) =>
    named(item, ['flower-bed', 'planter', 'planter-square', 'sidewalk-tree']),
  );
  const mesh = pool(
    scene,
    wings(b.spanMeters),
    new MeshBasicMaterial({ color: b.color, side: DoubleSide }),
    b.count,
  );
  return (amount: number, time: number): void => {
    if (amount <= 0 && !mesh.visible) return;
    for (let i = 0; i < b.count; i++) {
      const [x, y, z] = anchors[i % anchors.length]?.position ?? [0, 0, 0];
      const phase = time * (0.5 + spread(i) * 0.6) + i;
      position.set(
        x + Math.sin(phase) * b.roamMeters,
        y + b.heightMeters + Math.sin(phase * 2.3) * 0.3,
        z + Math.cos(phase * 1.3) * b.roamMeters,
      );
      const flap = 0.15 + 0.85 * Math.abs(Math.sin(time * b.flapsPerSecond * Math.PI + i));
      scale.set(flap * amount, amount, amount);
      mesh.setMatrixAt(i, matrix.compose(position, turn.setFromAxisAngle(UP, phase), scale));
    }
    commit(mesh, amount > 0);
  };
}

/** A fonte fica na calçada o tempo todo, seca; a água sai quando a praça chega a 75%. */
function createFountain(scene: Scene, models: ModelStore) {
  const f = R.fountain;
  const fountain = models.getModel('fountain').clone();
  fountain.position.set(f.x, f.y, f.z);
  scene.add(fountain);
  const mesh = pool(
    scene,
    new SphereGeometry(f.dropMeters, 6, 4),
    new MeshBasicMaterial({ color: f.jetColor }),
    f.drops,
  );
  return (amount: number, time: number): void => {
    if (amount <= 0 && !mesh.visible) return;
    for (let i = 0; i < f.drops; i++) {
      const life = (time / f.cycleSeconds + spread(i)) % 1;
      const angle = spread(i * 7) * TAU;
      const reach = f.spreadMeters * life * (0.6 + spread(i * 13) * 0.4);
      const rise = 4 * life * (1 - life) * f.jetMeters - life * f.fromMeters * 0.6;
      position.set(
        f.x + Math.cos(angle) * reach,
        f.y + f.fromMeters + rise,
        f.z + Math.sin(angle) * reach,
      );
      scale.setScalar(amount);
      mesh.setMatrixAt(i, matrix.compose(position, turn.identity(), scale));
    }
    commit(mesh, amount > 0);
  };
}

export function createAmbientLife(scene: Scene, models: ModelStore) {
  const flowers = createFlowers(scene);
  const lamps = createLamps(scene);
  const birds = createBirds(scene);
  const butterflies = createButterflies(scene);
  const fountain = createFountain(scene, models);
  const areas = createEase(AREA_CENTERS.length);
  // Pássaros, fonte e luzes finais.
  const total = createEase(3);
  const marks = [R.birdsAt, R.fountainAt, R.lampsAt];
  let time = 0;
  return (state: GameState, dtSeconds: number): void => {
    time += dtSeconds;
    const share = getCleanPercent(state) / 100;
    areas.step((i) => (isAreaCleared(state, i) ? 1 : 0), dtSeconds);
    total.step((i) => (share >= (marks[i] ?? 1) ? 1 : 0), dtSeconds);
    REVIVAL_UNIFORMS.uAlive.value.set(areas.value);
    const [wing = 0, water = 0, finished = 0] = total.value;
    flowers(areas.value);
    lamps(areas.value, finished, state.revival.repaired[LAMP_REPAIR] === true);
    birds(wing, time);
    butterflies(water, time);
    fountain(water, time);
  };
}
