import {
  AdditiveBlending,
  Box3,
  Color,
  Group,
  Mesh,
  type PerspectiveCamera,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  Vector3,
} from 'three';
import { RARE_VIEW, type RareId } from '../config/rares';
import type { GameEvent } from '../sim/events';
import { getPendingRares } from '../sim/rares';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';

// Disco que soma luz por cima: brilho sem luz de verdade.
const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv - 0.5;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float glow = max(0.0, 1.0 - length(vUv) * 2.0);
  gl_FragColor = vec4(uColor * glow * glow, 1.0);
  #include <colorspace_fragment>
}`;

interface Shown {
  root: Group;
  halo: Mesh;
  model: Group;
  age: number;
  /** Segundos de voo, ou null enquanto espera na pilha. */
  flight: number | null;
  from: Vector3;
}

export interface RareView {
  update(state: GameState, dtSeconds: number, aim: Vector3 | null): void;
  /** `burst` solta as faíscas de onde o raro estava. */
  react(event: GameEvent, burst: (at: Vector3) => void): void;
}

/** O modelo centrado e no tamanho combinado, qualquer que seja o original. */
function sizedModel(models: ModelStore, id: RareId): Group {
  const model = models.getModel(id).clone();
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  const scale = RARE_VIEW.sizeMeters / Math.max(size.x, size.y, size.z);
  model.scale.setScalar(scale);
  model.position.copy(box.getCenter(new Vector3())).multiplyScalar(-scale);
  return new Group().add(model);
}

function createHalo(): Mesh {
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uColor: { value: new Color(RARE_VIEW.glowColor).multiplyScalar(RARE_VIEW.glowStrength) },
    },
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const halo = new Mesh(new PlaneGeometry(RARE_VIEW.glowMeters, RARE_VIEW.glowMeters), material);
  halo.renderOrder = 1;
  return halo;
}

/** Onde o raro surge: perto da mira, sem sair de cima da pilha. */
function spawnPoint(state: GameState, aim: Vector3 | null, slot: number, out: Vector3): void {
  const { x, z } = aim ?? state.player;
  const distance = Math.hypot(x, z) || 1;
  const radius = aim
    ? Math.min(distance, RARE_VIEW.maxRadiusMeters)
    : RARE_VIEW.maxRadiusMeters / 2;
  // Os três nichos se abrem para os lados de quem olha, para um não cobrir o outro.
  const side = (slot - 1) * RARE_VIEW.spacingMeters;
  out.set((x * radius - z * side) / distance, 0, (z * radius + x * side) / distance);
}

export function createRareView(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
): RareView {
  const shown = new Map<RareId, Shown>();
  let time = 0;

  const add = (id: RareId, state: GameState, aim: Vector3 | null): void => {
    const root = new Group();
    const model = sizedModel(models, id);
    const halo = createHalo();
    root.add(model, halo);
    spawnPoint(state, aim, shown.size, root.position);
    scene.add(root);
    shown.set(id, { root, halo, model, age: 0, flight: null, from: new Vector3() });
  };

  const remove = (id: RareId, rare: Shown): void => {
    scene.remove(rare.root);
    rare.halo.geometry.dispose();
    (rare.halo.material as ShaderMaterial).dispose();
    shown.delete(id);
  };

  const animate = (id: RareId, rare: Shown, water: number, dt: number): void => {
    rare.age += dt;
    rare.model.rotation.y += dt * RARE_VIEW.spinRadiansPerSecond;
    rare.halo.quaternion.copy(camera.quaternion);
    if (rare.flight === null) {
      const bob = Math.sin(time * 3) * RARE_VIEW.bobMeters;
      rare.root.position.y = water + RARE_VIEW.aboveWaterMeters + bob;
      rare.root.scale.setScalar(Math.min(1, rare.age / RARE_VIEW.growSeconds));
      return;
    }
    rare.flight += dt;
    const progress = Math.min(1, rare.flight / RARE_VIEW.flySeconds);
    rare.root.position.lerpVectors(rare.from, camera.position, progress * progress);
    rare.root.scale.setScalar(1 - progress);
    if (progress === 1) remove(id, rare);
  };

  return {
    update(state, dtSeconds, aim) {
      time += dtSeconds;
      const pending = getPendingRares(state);
      for (const id of pending) if (!shown.has(id)) add(id, state, aim);
      for (const [id, rare] of shown) {
        // Partida trocada: o que não espera mais nem está voando sai.
        if (rare.flight === null && !pending.includes(id)) remove(id, rare);
        else animate(id, rare, state.waterMeters, dtSeconds);
      }
    },
    react(event, burst) {
      if (event.type !== 'rareCollected') return;
      const rare = shown.get(event.id);
      if (!rare) return;
      rare.flight = 0;
      rare.from.copy(rare.root.position);
      burst(rare.from);
    },
  };
}
