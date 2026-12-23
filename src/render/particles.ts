import {
  BoxGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { FEEL } from '../config/feel';

interface Particle {
  life: number;
  position: Vector3;
  velocity: Vector3;
}

export interface Particles {
  emit(at: { x: number; y: number; z: number }, count: number, color: number): void;
  update(dtSeconds: number): void;
}

const matrix = new Matrix4();
const size = new Vector3();
const rotation = new Quaternion();
const tint = new Color();

const around = () => Math.random() * 2 - 1;

/** Reserva fixa, criada no carregamento: acabou, reaproveita a mais antiga. */
export function createParticles(scene: Scene): Particles {
  const count = FEEL.particles.pool;
  const mesh = new InstancedMesh(new BoxGeometry(1, 0.3, 1), new MeshLambertMaterial(), count);
  mesh.frustumCulled = false;
  const pool: Particle[] = Array.from({ length: count }, () => ({
    life: 0,
    position: new Vector3(),
    velocity: new Vector3(),
  }));
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i, matrix.makeScale(0, 0, 0));
    mesh.setColorAt(i, tint.set(0xffffff));
  }
  scene.add(mesh);
  let cursor = 0;

  return {
    emit(at, amount, color) {
      const speed = FEEL.particles.speedMetersPerSecond;
      for (let i = 0; i < amount; i++) {
        const particle = pool[cursor];
        if (particle) {
          particle.life = FEEL.particles.lifeSeconds;
          particle.position.set(at.x, at.y, at.z);
          particle.velocity.set(around() * speed, Math.random() * speed, around() * speed);
          mesh.setColorAt(cursor, tint.set(color));
        }
        cursor = (cursor + 1) % count;
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    update(dtSeconds) {
      for (const [index, particle] of pool.entries()) {
        if (particle.life <= 0) continue;
        particle.life -= dtSeconds;
        particle.velocity.y -= FEEL.particles.gravityMetersPerSecond * dtSeconds;
        particle.position.addScaledVector(particle.velocity, dtSeconds);
        const left = Math.max(0, particle.life / FEEL.particles.lifeSeconds);
        size.setScalar(FEEL.particles.sizeMeters * left);
        mesh.setMatrixAt(index, matrix.compose(particle.position, rotation, size));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
