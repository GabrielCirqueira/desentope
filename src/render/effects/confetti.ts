import {
  Color,
  DoubleSide,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { CONFETTI } from '#configuracao/final/cena-final';

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const euler = new Euler();
const size = new Vector3(1, 1, 1);

/** Papel caindo sobre a praça. A queda é uma conta: nada é guardado por pedaço. */
export function createConfetti(scene: Scene) {
  const mesh = new InstancedMesh(
    new PlaneGeometry(CONFETTI.sizeMeters, CONFETTI.sizeMeters / 2),
    new MeshBasicMaterial({ side: DoubleSide }),
    CONFETTI.count,
  );
  const color = new Color();
  for (let i = 0; i < CONFETTI.count; i++) {
    mesh.setColorAt(i, color.set(CONFETTI.colors[i % CONFETTI.colors.length] ?? 0xffffff));
  }
  mesh.visible = false;
  mesh.frustumCulled = false;
  scene.add(mesh);
  let time = 0;

  const place = (i: number): void => {
    // Espalha em espiral, para cobrir o disco sem sorteio.
    const radius = CONFETTI.radiusMeters * Math.sqrt((i + 0.5) / CONFETTI.count);
    const angle = i * 2.4;
    const delay = (i % 17) / 17;
    const fall = Math.max(0, time - delay) * CONFETTI.fallMetersPerSecond;
    position.set(
      Math.cos(angle) * radius + Math.sin(time * 2 + i) * 0.3,
      Math.max(0.05, CONFETTI.heightMeters + (i % 11) * 0.3 - fall),
      Math.sin(angle) * radius,
    );
    rotation.setFromEuler(euler.set(time * 3 + i, i, time * 2));
    mesh.setMatrixAt(i, matrix.compose(position, rotation, size));
  };

  return {
    burst(): void {
      time = 0;
      mesh.visible = true;
    },
    update(dtSeconds: number): void {
      if (!mesh.visible) return;
      time += dtSeconds;
      for (let i = 0; i < CONFETTI.count; i++) place(i);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = time < CONFETTI.seconds;
    },
  };
}
