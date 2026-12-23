import { type InstancedMesh, Scene } from 'three';
import { describe, expect, it } from 'vitest';
import { FEEL } from '../../src/config/feel';
import { getMaterial } from '../../src/config/materials';
import { createParticles } from '../../src/render/particles';

describe('partículas', () => {
  it('a reserva não cresce em 5 minutos puxando', () => {
    const scene = new Scene();
    const particles = createParticles(scene);
    const [mesh] = scene.children;
    const matrices = (mesh as InstancedMesh).instanceMatrix.array;
    for (let pull = 0; pull < 5 * 60 * 6; pull++) {
      particles.emit({ x: 0, y: 0, z: 0 }, FEEL.particles.perPull, getMaterial('mud').particle);
      particles.update(1 / 6);
    }
    expect(scene.children).toHaveLength(1);
    expect((mesh as InstancedMesh).count).toBe(FEEL.particles.pool);
    expect((mesh as InstancedMesh).instanceMatrix.array).toBe(matrices);
  });
});
