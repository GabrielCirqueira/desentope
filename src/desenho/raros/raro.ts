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
import { RARE_HINT, RARE_VIEW, type RareId } from '#configuracao/raros/raros';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { getGlow } from '#desenho/qualidade/reduzir-brilhos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { getHiddenRareNear } from '#regras/raros/pista-de-raro';
import { getVisibleRareItems } from '#regras/raros/raros';
import type { VisibleRareItem } from '#regras/regioes/moedas-antigas';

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
  /** Altura em que ele flutua. */
  base: number;
}

export interface RareView {
  update(state: GameState, dtSeconds: number): void;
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

export function createRareView(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
): RareView {
  const shown = new Map<string, Shown>();
  let time = 0;

  const add = (item: VisibleRareItem): void => {
    const { key, id, target: hideout } = item;
    const root = new Group();
    const model = sizedModel(models, id);
    const halo = createHalo();
    root.add(model, halo);
    // Aparece onde estava escondido, e gira esperando.
    root.position.set(hideout.x, hideout.y, hideout.z);
    scene.add(root);
    const base = hideout.y + RARE_VIEW.aboveGroundMeters;
    shown.set(key, { root, halo, model, age: 0, flight: null, from: new Vector3(), base });
  };

  const remove = (key: string, rare: Shown): void => {
    scene.remove(rare.root);
    rare.halo.geometry.dispose();
    (rare.halo.material as ShaderMaterial).dispose();
    shown.delete(key);
  };

  const animate = (key: string, rare: Shown, dt: number): void => {
    rare.age += dt;
    rare.model.rotation.y += dt * RARE_VIEW.spinRadiansPerSecond;
    rare.halo.quaternion.copy(camera.quaternion);
    if (rare.flight === null) {
      const bob = Math.sin(time * 3) * RARE_VIEW.bobMeters;
      rare.root.position.y = rare.base + bob;
      rare.root.scale.setScalar(Math.min(1, rare.age / RARE_VIEW.growSeconds));
      return;
    }
    rare.flight += dt;
    const progress = Math.min(1, rare.flight / RARE_VIEW.flySeconds);
    rare.root.position.lerpVectors(rare.from, camera.position, progress * progress);
    rare.root.scale.setScalar(1 - progress);
    if (progress === 1) remove(key, rare);
  };

  const flash = createHalo();
  flash.visible = false;
  scene.add(flash);
  /** O brilho rápido no esconderijo de um raro que ainda não apareceu. */
  const hint = (state: GameState): void => {
    const phase = time % RARE_HINT.everySeconds;
    const on = phase < RARE_HINT.flashSeconds;
    const rare = on ? getHiddenRareNear(state, RARE_HINT.meters) : null;
    flash.visible = rare !== null;
    if (!rare) return;
    flash.position.set(rare.x, rare.y + RARE_HINT.flashMeters, rare.z);
    flash.scale.setScalar(Math.sin((phase / RARE_HINT.flashSeconds) * Math.PI) * getGlow(scene));
    flash.quaternion.copy(camera.quaternion);
  };

  return {
    update(state, dtSeconds) {
      time += dtSeconds;
      hint(state);
      const pending = getVisibleRareItems(state);
      const keys = new Set(pending.map((item) => item.key));
      for (const item of pending) if (!shown.has(item.key)) add(item);
      for (const [key, rare] of shown) {
        // Partida trocada: o que não espera mais nem está voando sai.
        if (rare.flight === null && !keys.has(key)) remove(key, rare);
        else animate(key, rare, dtSeconds);
      }
    },
    react(event, burst) {
      if (event.type !== 'rareCollected') return;
      const rare = shown.get(event.key ?? event.id);
      if (!rare) return;
      rare.flight = 0;
      rare.from.copy(rare.root.position);
      burst(rare.from);
    },
  };
}
