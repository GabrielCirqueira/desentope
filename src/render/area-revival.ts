import {
  AdditiveBlending,
  CylinderGeometry,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
  type Scene,
} from 'three';
import { LOCATOR, WAVE } from '#configuracao/lixo/area-quase-limpa';
import type { GameState } from '#regras/partida/estado';

const matrix = new Matrix4();

/**
 * Localizador: nas áreas com poucas peças, cada alvo que falta ganha um feixe fino de luz, visível
 * da praça toda. Só desenho: lê o estado e nunca o muda.
 */
export function createLocator(scene: Scene) {
  const geometry = new CylinderGeometry(
    LOCATOR.radiusMeters,
    LOCATOR.radiusMeters,
    LOCATOR.heightMeters,
    6,
    1,
    true,
  );
  const material = new MeshBasicMaterial({
    color: LOCATOR.color,
    transparent: true,
    opacity: LOCATOR.opacity,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const beams = new InstancedMesh(geometry, material, LOCATOR.maxBeams);
  beams.instanceMatrix.setUsage(DynamicDrawUsage);
  beams.frustumCulled = false;
  beams.count = 0;
  scene.add(beams);
  let wait = 0;

  return {
    update(state: GameState, dtSeconds: number): void {
      wait -= dtSeconds;
      if (wait > 0) return;
      wait = 1 / LOCATOR.refreshPerSecond;
      let count = 0;
      for (const target of state.targets) {
        if (count >= LOCATOR.maxBeams || target.piecesLeft === 0 || target.kind === 'drain')
          continue;
        const area = state.areas[target.area];
        if (!area || area.piecesLeft > LOCATOR.piecesLeftAtMost) continue;
        matrix.makeTranslation(target.x, target.y + LOCATOR.heightMeters / 2, target.z);
        beams.setMatrixAt(count, matrix);
        count += 1;
      }
      beams.count = count;
      beams.instanceMatrix.needsUpdate = true;
    },
    dispose(): void {
      scene.remove(beams);
      geometry.dispose();
      material.dispose();
      beams.dispose();
    },
  };
}

/** A onda da área limpa: um anel claro que sai do ralo. Não tira o controle da pessoa. */
export function createWave(scene: Scene) {
  const geometry = new RingGeometry(1 - WAVE.ringShare, 1, 48).rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({
    color: WAVE.color,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const ring = new Mesh(geometry, material);
  ring.visible = false;
  scene.add(ring);
  let elapsed = 0;

  return {
    start(x: number, y: number, z: number): void {
      ring.position.set(x, y + WAVE.liftMeters, z);
      ring.visible = true;
      elapsed = 0;
    },
    update(dtSeconds: number): void {
      if (!ring.visible) return;
      elapsed += dtSeconds;
      const share = Math.min(1, elapsed / WAVE.seconds);
      const radius = Math.max(0.01, share * WAVE.radiusMeters);
      ring.scale.set(radius, 1, radius);
      material.opacity = WAVE.opacity * (1 - share);
      if (share >= 1) ring.visible = false;
    },
  };
}
