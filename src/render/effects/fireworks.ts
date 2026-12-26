import {
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  type Scene,
  SphereGeometry,
} from 'three';
import { FIREWORKS } from '#configuracao/final/cena-final';
import { REVIVAL } from '#configuracao/lixo/area-quase-limpa';
import { PARTY } from '#configuracao/moradores/moradores';
import { REPAIRS } from '#configuracao/reabertura/consertos';

const fountain = REPAIRS[PARTY.fountainRepair] ?? REVIVAL.fountain;
const dummy = new Object3D();
const color = new Color();
/** O ângulo de ouro espalha as fagulhas sem sorteio. */
const GOLDEN = 2.399963;

/** Rajadas no céu, uma depois da outra: cada fagulha é uma conta, nada é guardado. */
export function createFireworks(scene: Scene) {
  const { bursts, sparks, colors } = FIREWORKS;
  const mesh = new InstancedMesh(
    new SphereGeometry(FIREWORKS.sparkMeters, 5, 3),
    new MeshBasicMaterial({ fog: false }),
    bursts * sparks,
  );
  for (let i = 0; i < bursts * sparks; i++) {
    mesh.setColorAt(i, color.set(colors[Math.floor(i / sparks) % colors.length] ?? 0xffffff));
  }
  mesh.visible = false;
  mesh.frustumCulled = false;
  scene.add(mesh);
  let time = 0;
  let left = 0;

  const place = (burst: number, spark: number): void => {
    const at = time - (burst * FIREWORKS.burstSeconds) / bursts;
    const share = (at % FIREWORKS.burstSeconds) / FIREWORKS.burstSeconds;
    const up = 1 - (2 * (spark + 0.5)) / sparks;
    const around = spark * GOLDEN;
    const ring = Math.sqrt(1 - up * up);
    const reach = FIREWORKS.radiusMeters * Math.sqrt(Math.max(0, share));
    const side = Math.cos(burst * GOLDEN) * FIREWORKS.spreadMeters;
    dummy.position.set(
      fountain.x + side + Math.cos(around) * ring * reach,
      FIREWORKS.heightMeters + (burst % 3) * 2 + up * reach - share * share * FIREWORKS.dropMeters,
      fountain.z +
        Math.sin(burst * GOLDEN) * FIREWORKS.spreadMeters * 0.5 +
        Math.sin(around) * ring * reach,
    );
    // Some encolhendo; antes da vez dela a rajada não aparece.
    dummy.scale.setScalar(at < 0 ? 0 : 1 - share * share);
    dummy.updateMatrix();
    mesh.setMatrixAt(burst * sparks + spark, dummy.matrix);
  };

  return {
    start(seconds: number): void {
      time = 0;
      left = seconds;
      mesh.visible = true;
    },
    update(dtSeconds: number): void {
      if (!mesh.visible) return;
      time += dtSeconds;
      left -= dtSeconds;
      mesh.visible = left > 0;
      for (let b = 0; b < bursts; b++) for (let i = 0; i < sparks; i++) place(b, i);
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
