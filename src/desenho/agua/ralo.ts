// O ralo: a luz que chama quando ele libera, a grade que sai, o redemoinho e a água descendo.
import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  type Object3D,
  Quaternion,
  RingGeometry,
  type Scene,
  Vector3,
} from 'three';
import { DRAIN_VIEW as V } from '#configuracao/agua/ralo-na-tela';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { DRAIN_MODEL } from '#configuracao/lixo/espalhamento';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { getGlow } from '#desenho/qualidade/reduzir-brilhos';
import { getPlazaWaterMeters } from '#regras/agua/agua';
import { drainLeftToClean } from '#regras/agua/ralos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

const matrix = new Matrix4();
const position = new Vector3();
const scale = new Vector3();
const turn = new Quaternion();
const UP = new Vector3(0, 1, 0);
const color = new Color();

/** A água da tela desce devagar atrás da água das regras. */
function createWaterEase() {
  let shown = Number.NaN;
  const speed = V.stepMeters / V.dropSeconds;
  return (target: number, dtSeconds: number, draining: boolean): number => {
    if (draining || Number.isNaN(shown) || Math.abs(target - shown) > V.snapMeters) shown = target;
    const step = speed * dtSeconds;
    shown += Math.max(-step, Math.min(step, target - shown));
    return shown;
  };
}

function glow(opacity: number): MeshBasicMaterial {
  return new MeshBasicMaterial({
    color: V.beacon.color,
    transparent: true,
    opacity,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    fog: false,
  });
}

function instanced(scene: Scene, geometry: RingGeometry | CylinderGeometry, count: number) {
  const mesh = new InstancedMesh(geometry, glow(V.beacon.opacity), count);
  mesh.count = 0;
  mesh.frustumCulled = false;
  // Depois da água, para ela não passar por cima.
  mesh.renderOrder = 2;
  scene.add(mesh);
  return mesh;
}

/** Anel e feixe sobre cada ralo liberado. */
function createBeacons(scene: Scene) {
  const b = V.beacon;
  const ring = instanced(
    scene,
    new RingGeometry(b.ringInnerMeters, b.ringOuterMeters, 32).rotateX(-Math.PI / 2),
    AREAS.length,
  );
  const beam = instanced(
    scene,
    new CylinderGeometry(
      b.beamRadiusMeters,
      b.beamRadiusMeters,
      b.beamHeightMeters,
      12,
      1,
      true,
    ).translate(0, b.beamHeightMeters / 2, 0),
    AREAS.length,
  );
  let time = 0;
  return (state: GameState, water: number, dtSeconds: number): void => {
    time += dtSeconds;
    let count = 0;
    for (const target of state.targets) {
      if (target.kind !== 'drain' || target.piecesLeft === 0) continue;
      if (drainLeftToClean(state, target.area) > 0) continue;
      matrix.makeTranslation(target.x, Math.max(target.y, water) + b.liftMeters, target.z);
      ring.setMatrixAt(count, matrix);
      beam.setMatrixAt(count, matrix);
      count++;
    }
    const wave = Math.sin(time * b.pulsesPerSecond * Math.PI * 2);
    (ring.material as MeshBasicMaterial).opacity =
      (b.opacity + b.pulseOpacity * wave) * getGlow(scene);
    (beam.material as MeshBasicMaterial).opacity =
      (b.opacity + b.pulseOpacity * wave) * 0.7 * getGlow(scene);
    ring.count = beam.count = count;
    ring.instanceMatrix.needsUpdate = beam.instanceMatrix.needsUpdate = true;
  };
}

/** A grade gira 90°, sobe e some. */
function createGrate(scene: Scene, models: ModelStore) {
  const part = models.getModel(DRAIN_MODEL).getObjectByName('grate');
  if (!part) throw new Error('O ralo não tem a parte grate');
  const grate: Object3D = part.clone(true);
  grate.visible = false;
  grate.matrixAutoUpdate = true;
  scene.add(grate);
  let time = -1;
  let base = 0;
  return {
    start(x: number, y: number, z: number): void {
      time = 0;
      base = y;
      grate.position.set(x, y, z);
      grate.visible = true;
    },
    update(dtSeconds: number): void {
      if (time < 0) return;
      time += dtSeconds;
      const { turnSeconds, turnRadians, leaveSeconds, leaveHeightMeters } = V.grate;
      grate.rotation.y = turnRadians * Math.min(1, time / turnSeconds);
      const out = Math.max(0, Math.min(1, (time - turnSeconds) / leaveSeconds));
      grate.position.y = base + leaveHeightMeters * out;
      grate.scale.setScalar(1 - out);
      if (out >= 1) {
        time = -1;
        grate.visible = false;
      }
    },
  };
}

/** Folhas e espuma rodando para dentro do ralo. */
function createWhirl(scene: Scene) {
  const w = V.whirl;
  const geometry = new CircleGeometry(w.sizeMeters, 5).rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({ transparent: true, depthWrite: false });
  const mesh = new InstancedMesh(geometry, material, w.pieces);
  for (let i = 0; i < w.pieces; i++) {
    const leaf = i % w.leafEvery === 0;
    const tone = leaf ? (w.leafColors[i % w.leafColors.length] ?? w.foamColor) : w.foamColor;
    mesh.setColorAt(i, color.setHex(tone));
  }
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  scene.add(mesh);
  let time = -1;
  let cx = 0;
  let cz = 0;

  const place = (i: number, water: number): void => {
    // Cada peça parte de um raio e de um ângulo próprios, sem sorteio.
    const seed = (i * 0.618_034) % 1;
    const progress = (time / w.seconds + seed) % 1;
    const radius = w.radiusMeters * (1 - progress);
    const angle = seed * Math.PI * 2 + (time + progress * 2) * w.turnsPerSecond * Math.PI * 2;
    position.set(cx + Math.cos(angle) * radius, water + 0.05, cz + Math.sin(angle) * radius);
    // Nasce e morre pequena, e tudo some no fim.
    scale.setScalar(Math.sin(progress * Math.PI) * Math.min(1, (w.seconds - time) * 2));
    mesh.setMatrixAt(i, matrix.compose(position, turn.setFromAxisAngle(UP, angle), scale));
  };

  return {
    start(x: number, z: number): void {
      time = 0;
      cx = x;
      cz = z;
      mesh.visible = true;
    },
    update(water: number, dtSeconds: number): void {
      if (time < 0) return;
      time += dtSeconds;
      if (time >= w.seconds) {
        time = -1;
        mesh.visible = false;
        return;
      }
      for (let i = 0; i < w.pieces; i++) place(i, water);
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createDrainView(scene: Scene, models: ModelStore) {
  const ease = createWaterEase();
  const beacons = createBeacons(scene);
  const grate = createGrate(scene, models);
  const whirl = createWhirl(scene);
  let water = 0;
  return {
    /** A altura da água a desenhar neste quadro. */
    water(state: GameState, dtSeconds: number, override?: number): number {
      const draining = state.finale.stage === 'draining';
      water = override ?? ease(getPlazaWaterMeters(state), dtSeconds, draining);
      return water;
    },
    update(state: GameState, dtSeconds: number): void {
      beacons(state, water, dtSeconds);
      grate.update(dtSeconds);
      whirl.update(water, dtSeconds);
    },
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'targetCleared') return;
      const target = state.targets[event.target];
      if (target?.kind !== 'drain') return;
      grate.start(target.x, Math.max(target.y, water), target.z);
      whirl.start(target.x, target.z);
    },
  };
}
