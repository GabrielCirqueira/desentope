import { BufferAttribute, BufferGeometry, Points, PointsMaterial, type Scene } from 'three';
import { FLOOR_TOOL_VIEW as VIEW } from '../../config/feel';

/** Gotas reaproveitadas: acabou, a mais antiga volta. */
export function createSpray(scene: Scene) {
  const count = VIEW.sprayCount;
  const position = new Float32Array(count * 3).fill(-9);
  const velocity = new Float32Array(count * 4);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  const material = new PointsMaterial({ color: VIEW.sprayColor, size: VIEW.sprayMeters });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);
  let next = 0;
  return {
    emit(x: number, y: number, z: number, spread: number, yaw: number): void {
      const k = next++ % count;
      const side = (Math.random() - 0.5) * spread;
      position.set([x + Math.cos(yaw) * side, y + 0.05, z - Math.sin(yaw) * side], k * 3);
      const jitter = () => (Math.random() - 0.5) * 2;
      velocity.set(
        [jitter() - Math.sin(yaw), 1.2 + Math.random() * 1.8, jitter() - Math.cos(yaw), 0.6],
        k * 4,
      );
    },
    update(dtSeconds: number): void {
      for (let k = 0; k < count; k++) {
        let life = velocity[k * 4 + 3] ?? 0;
        if (life <= 0) continue;
        life -= dtSeconds;
        velocity[k * 4 + 3] = life;
        const fall = (velocity[k * 4 + 1] ?? 0) - VIEW.sprayGravity * dtSeconds;
        velocity[k * 4 + 1] = fall;
        for (let axis = 0; axis < 3; axis++) {
          position[k * 3 + axis] =
            (position[k * 3 + axis] ?? 0) + (velocity[k * 4 + axis] ?? 0) * dtSeconds;
        }
        if (life <= 0) position[k * 3 + 1] = -9;
      }
      (geometry.getAttribute('position') as BufferAttribute).needsUpdate = true;
    },
  };
}
