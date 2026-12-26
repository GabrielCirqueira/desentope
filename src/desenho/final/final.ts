import { type Object3D, type Scene, Vector3 } from 'three';
import { FINALE, FINALE_VIEW } from '#configuracao/final/cena-final';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { castShadows } from '#desenho/cena/objeto-parado';
import type { GameState } from '#regras/partida/estado';

interface Part {
  object: Object3D;
  home: Vector3;
  /** Para onde o pedaço se abre e voa. */
  out: Vector3;
}

function createParts(plug: Object3D): Part[] {
  return plug.children.map((object, index) => {
    const out = new Vector3(object.position.x, 0, object.position.z);
    // O bloco do meio não tem lado: ganha um pela ordem.
    if (out.lengthSq() < 0.01) out.set(Math.cos(index * 2.4), 0, Math.sin(index * 2.4));
    return { object, home: object.position.clone(), out: out.normalize() };
  });
}

/** Três estágios de rachadura: os pedaços se abrem um pouco mais a cada um. */
function crack(plug: Object3D, parts: Part[], progress: number, time: number): void {
  const stage = Math.floor(progress * FINALE_VIEW.crackStages);
  plug.position.x =
    FINALE_VIEW.center.x + Math.sin(time * 50) * FINALE_VIEW.trembleMeters * progress;
  for (const { object, home, out } of parts) {
    object.position.copy(home).addScaledVector(out, stage * FINALE_VIEW.splitMeters);
    const tilt = stage * FINALE_VIEW.splitRadians;
    object.rotation.set(out.z * tilt, 0, -out.x * tilt);
  }
}

/** Cada pedaço salta numa curva calculada, sem física. */
function burst(parts: Part[], progress: number): void {
  const { burstOutMeters, burstUpMeters, burstSpinRadians } = FINALE_VIEW;
  for (const { object, home, out } of parts) {
    object.position.copy(home).addScaledVector(out, progress * burstOutMeters);
    object.position.y += 4 * progress * (1 - progress) * burstUpMeters;
    object.rotation.set(
      out.z * progress * burstSpinRadians,
      0,
      -out.x * progress * burstSpinRadians,
    );
  }
}

export function createFinaleView(scene: Scene, models: ModelStore) {
  const plug = models.getModel('final-plug').clone();
  castShadows(plug);
  plug.visible = false;
  plug.position.set(FINALE_VIEW.center.x, 0, FINALE_VIEW.center.z);
  scene.add(plug);
  const parts = createParts(plug);
  let time = 0;

  return {
    update({ finale }: GameState, dtSeconds: number): void {
      time += dtSeconds;
      const { stage, seconds } = finale;
      const flying = stage === 'draining' && seconds < FINALE_VIEW.burstSeconds;
      plug.visible = stage === 'plug' || flying;
      if (stage === 'plug') crack(plug, parts, seconds / FINALE.holdSeconds, time);
      else if (flying) burst(parts, seconds / FINALE_VIEW.burstSeconds);
    },
  };
}
