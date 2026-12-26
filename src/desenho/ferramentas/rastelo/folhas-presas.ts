// As folhas presas no rastelo: um volume que cresce e até 24 folhas por cima, que ao soltar
// rodopiam para a mochila.
import {
  Euler,
  InstancedMesh,
  Matrix4,
  Mesh,
  type Object3D,
  type PerspectiveCamera,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import type { ModelName } from '#configuracao/cena/modelos';
import { RAKE_VIEW } from '#configuracao/ferramentas/rastelo/folhas-no-rastelo';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { getPlazaWaterMeters } from '#regras/agua/agua';
import { levelOf } from '#regras/ferramentas/comum/marcos-de-nivel';
import { rakeCount, rakeLimit } from '#regras/ferramentas/rastelo/rastelo';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

const ray = new Vector3();
const goal = new Vector3();
const backpack = new Vector3();
const position = new Vector3();
const size = new Vector3();
const euler = new Euler();
const rotation = new Quaternion();
const matrix = new Matrix4();

/** O ponto do chão embaixo dos dentes do rastelo, como ele aparece na tela. */
function groundUnderRake(state: GameState, camera: PerspectiveCamera, out: Vector3): void {
  const [sx, sy] = RAKE_VIEW.screenPoint;
  camera.updateMatrixWorld();
  ray.set(sx, sy, 0.5).unproject(camera).sub(camera.position);
  const floor = Math.max(state.player.y, getPlazaWaterMeters(state));
  const flat = Math.hypot(ray.x, ray.z) || 1;
  const down = ray.y < 0 ? ((camera.position.y - floor) / -ray.y) * flat : Number.POSITIVE_INFINITY;
  const meters = Math.min(RAKE_VIEW.maxMeters, down);
  out.set(
    camera.position.x + (ray.x / flat) * meters,
    0,
    camera.position.z + (ray.z / flat) * meters,
  );
  // Com a praça alagada, as folhas boiam.
  const ground = dataOf(state).ground.heightAt(out.x, out.z) ?? floor;
  out.y = Math.max(ground, getPlazaWaterMeters(state)) + RAKE_VIEW.liftMeters;
}

function firstMesh(source: Object3D): Mesh | null {
  let found: Mesh | null = null;
  source.traverse((child) => {
    if (!found && child instanceof Mesh) found = child;
  });
  return found;
}

function createLeaves(scene: Scene, models: ModelStore, name: ModelName): InstancedMesh | null {
  const source = firstMesh(models.getModel(name));
  if (!source) return null;
  const mesh = new InstancedMesh(source.geometry, source.material, RAKE_VIEW.maxLeaves);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  return mesh;
}

/** A folha de número `index` no monte: em espiral, as de dentro mais altas. */
function restLeaf(index: number, center: Vector3, fill: number): void {
  const share = Math.sqrt((index + 0.5) / RAKE_VIEW.maxLeaves);
  const angle = index * RAKE_VIEW.goldenAngleRadians;
  const radius = share * RAKE_VIEW.spreadMeters * (0.5 + 0.5 * fill);
  position.set(
    center.x + Math.cos(angle) * radius,
    center.y + (1 - share) * RAKE_VIEW.stackMeters * fill,
    center.z + Math.sin(angle) * radius,
  );
  euler.set(Math.sin(index * 3.1) * 0.5, angle, Math.cos(index * 1.7) * 0.5);
  size.setScalar(RAKE_VIEW.leafScale);
}

/** Nível 10: o monte vira redemoinho, um funil que gira em cima do rastelo. */
function whirlLeaf(index: number, center: Vector3, time: number): void {
  const { heightMeters, turnsPerSecond, footMeters, topMeters, riseSeconds } = RAKE_VIEW.whirl;
  const share = ((index + 0.5) / RAKE_VIEW.maxLeaves + time / riseSeconds) % 1;
  const angle = index * RAKE_VIEW.goldenAngleRadians + time * turnsPerSecond * 2 * Math.PI;
  const radius = footMeters + (topMeters - footMeters) * share;
  position.set(
    center.x + Math.cos(angle) * radius,
    center.y + share * heightMeters,
    center.z + Math.sin(angle) * radius,
  );
  euler.set(angle, angle * 0.7, index);
  size.setScalar(RAKE_VIEW.leafScale);
}

/** A mesma folha voando: sobe rodopiando e some na mochila. */
function flyLeaf(index: number, elapsed: number): void {
  const stagger = (index / RAKE_VIEW.maxLeaves) * RAKE_VIEW.flightStaggerShare;
  const share = elapsed / RAKE_VIEW.flightSeconds;
  const t = Math.min(1, Math.max(0, (share - stagger) / (1 - RAKE_VIEW.flightStaggerShare)));
  const swirl = Math.sin(Math.PI * t) * RAKE_VIEW.swirlMeters;
  const angle = index * RAKE_VIEW.goldenAngleRadians + t * RAKE_VIEW.swirlTurns * 2 * Math.PI;
  position.lerp(backpack, t * t);
  position.x += Math.cos(angle) * swirl;
  position.z += Math.sin(angle) * swirl;
  position.y += Math.sin(Math.PI * t) * RAKE_VIEW.flightArcMeters;
  euler.x += t * RAKE_VIEW.spinRadians;
  euler.y += t * RAKE_VIEW.spinRadians;
  const scale = RAKE_VIEW.leafScale * (1 + (RAKE_VIEW.endScale - 1) * t);
  size.setScalar(t >= 1 ? 0 : scale);
}

function show(mesh: InstancedMesh | null, amount: number): void {
  if (!mesh) return;
  mesh.visible = amount > 0;
  mesh.count = amount;
  mesh.instanceMatrix.needsUpdate = true;
}

/** Quanto da carga não é folha, de 0 a 1. */
function mixedShare(state: GameState): number {
  const total = rakeCount(state);
  if (total === 0) return 0;
  let mixed = 0;
  for (const [area, count] of state.rakeLoad.pieces.entries())
    if (dataOf(state).areas[area]?.id !== 'leaves') mixed += count;
  return mixed / total;
}

export function createRakeHeap(scene: Scene, camera: PerspectiveCamera, models: ModelStore) {
  const leaves = createLeaves(scene, models, RAKE_VIEW.leafModel);
  const bottles = createLeaves(scene, models, RAKE_VIEW.bottleModel);
  const heap = models.getModel(RAKE_VIEW.heapModel).clone();
  heap.visible = false;
  scene.add(heap);
  const center = new Vector3();
  let shown = 0;
  let fill = 0;
  let flying = 0;
  let time = 0;
  let whirling = false;
  let mixShare = 0;
  let elapsed: number = RAKE_VIEW.flightSeconds;

  const draw = (count: number, inFlight: boolean): void => {
    let plain = 0;
    let mixed = 0;
    for (let i = 0; i < count; i++) {
      if (whirling) whirlLeaf(i, center, time);
      else restLeaf(i, center, fill);
      if (inFlight) flyLeaf(i, elapsed);
      matrix.compose(position, rotation.setFromEuler(euler), size);
      // Garrafas e papéis aparecem no meio das folhas, na mesma proporção.
      if (i < count * mixShare) bottles?.setMatrixAt(mixed++, matrix);
      else leaves?.setMatrixAt(plain++, matrix);
    }
    show(leaves, plain);
    show(bottles, mixed);
  };

  const follow = (state: GameState, dtSeconds: number, fresh: boolean): void => {
    groundUnderRake(state, camera, goal);
    if (fresh) center.copy(goal);
    else center.lerp(goal, 1 - Math.exp(-dtSeconds / RAKE_VIEW.lagSeconds));
  };

  return {
    react(event: GameEvent): void {
      if (event.type !== 'rakeReleased') return;
      flying = Math.min(shown, event.stored);
      elapsed = 0;
    },
    update(state: GameState, dtSeconds: number): void {
      const count = Math.min(RAKE_VIEW.maxLeaves, rakeCount(state));
      const wanted = count > 0 ? rakeCount(state) / rakeLimit(state) : 0;
      if (count > 0) follow(state, dtSeconds, shown === 0);
      shown = count;
      time += dtSeconds;
      whirling = levelOf(state, 'rake') >= RAKE_VIEW.whirl.fromLevel;
      // Ao soltar, o que voa é o que estava preso.
      if (count > 0) mixShare = mixedShare(state);
      fill += (wanted - fill) * (1 - Math.exp(-dtSeconds / RAKE_VIEW.heapGrowSeconds));
      heap.visible = fill > 0.02;
      heap.position.copy(center);
      heap.scale.setScalar(Math.max(fill, 0.01) * RAKE_VIEW.heapScale);
      elapsed += dtSeconds;
      const inFlight = count === 0 && elapsed < RAKE_VIEW.flightSeconds;
      if (inFlight) {
        const [x = 0, y = 0, z = 0] = FEEL.flying.backpackOffset;
        camera.updateMatrixWorld();
        camera.localToWorld(backpack.set(x, y, z));
      }
      draw(inFlight ? flying : count, inFlight);
    },
  };
}
