import {
  BoxGeometry,
  Color,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import type { Material } from '#configuracao/lixo/materiais';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';

interface Particle {
  life: number;
  position: Vector3;
  velocity: Vector3;
  kind: Material['particle'] | null;
  /** Ângulo de partida do grão, para não saírem todos iguais. */
  angle: number;
}

export interface Particles {
  emit(at: { x: number; y: number; z: number }, count: number, kind: Material['particle']): void;
  update(dtSeconds: number): void;
}

const matrix = new Matrix4();
const size = new Vector3();
const rotation = new Quaternion();
const euler = new Euler();
const tint = new Color();

const around = () => Math.random() * 2 - 1;

/** Reserva fixa, criada no carregamento: acabou, reaproveita a mais antiga. */
export function createParticles(scene: Scene, glows = false): Particles {
  const count = FEEL.particles.pool;
  // Faísca não recebe sombra nem luz: a própria cor já é o brilho.
  const material = glows ? new MeshBasicMaterial() : new MeshLambertMaterial();
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), material, count);
  mesh.frustumCulled = false;
  const pool: Particle[] = Array.from({ length: count }, () => ({
    life: 0,
    position: new Vector3(),
    velocity: new Vector3(),
    kind: null,
    angle: 0,
  }));
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i, matrix.makeScale(0, 0, 0));
    mesh.setColorAt(i, tint.set(0xffffff));
  }
  scene.add(mesh);
  let cursor = 0;

  return {
    emit(at, amount, kind) {
      const speed = FEEL.particles.speedMetersPerSecond;
      for (let i = 0; i < amount; i++) {
        const particle = pool[cursor];
        if (particle) {
          particle.life = FEEL.particles.lifeSeconds;
          particle.position.set(at.x, at.y, at.z);
          particle.velocity.set(around() * speed, Math.random() * speed, around() * speed);
          particle.kind = kind;
          particle.angle = kind.tumbleRadiansPerSecond ? Math.random() * Math.PI * 2 : 0;
          mesh.setColorAt(cursor, tint.set(kind.color));
        }
        cursor = (cursor + 1) % count;
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    update(dtSeconds) {
      for (const [index, particle] of pool.entries()) {
        if (particle.life <= 0 || !particle.kind) continue;
        particle.life -= dtSeconds;
        const gravity = FEEL.particles.gravityMetersPerSecond * particle.kind.gravityScale;
        particle.velocity.y -= gravity * dtSeconds;
        particle.position.addScaledVector(particle.velocity, dtSeconds);
        const left = Math.max(0, particle.life / FEEL.particles.lifeSeconds);
        const [x, y, z] = particle.kind.shape;
        size.set(x, y, z).multiplyScalar(FEEL.particles.sizeMeters * left);
        particle.angle += particle.kind.tumbleRadiansPerSecond * dtSeconds;
        rotation.setFromEuler(euler.set(particle.angle, particle.angle / 2, 0));
        mesh.setMatrixAt(index, matrix.compose(particle.position, rotation, size));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
