// Pneu e metal puxados pelo gancho: saem do monte um atrás do outro e vêm rolando até a pessoa.
import { Box3, Euler, InstancedMesh, Matrix4, Mesh, Quaternion, type Scene, Vector3 } from 'three';
import { HOOK_VIEW } from '#configuracao/ferramentas/gancho/gancho-na-tela';
import { LAYERS, type LayerId } from '#configuracao/lixo/resistencia';
import type { ModelStore } from '#desenho/cena/modelos/carregador';

const ROLL = HOOK_VIEW.roll;
export const ROLLING: readonly LayerId[] = ['tires', 'metal'];

interface Roll {
  /** Segundos desde a saída; negativo espera a vez. */
  seconds: number;
  from: Vector3;
  to: Vector3;
}

interface Carrier {
  layer: LayerId;
  meshes: InstancedMesh[];
  /** Deixa a peça em pé, com o eixo dela na horizontal, em volta do próprio centro. */
  stand: Matrix4;
  radius: number;
  rolls: Roll[];
  next: number;
}

const matrix = new Matrix4();
const place = new Matrix4();
const position = new Vector3();
const size = new Vector3();
const rotation = new Quaternion();
const euler = new Euler(0, 0, 0, 'YXZ');

function createCarrier(scene: Scene, models: ModelStore, layer: LayerId, name: string): Carrier {
  const model = models.getModel(name as never);
  const box = new Box3().setFromObject(model);
  const spans = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  const flat = spans.y <= spans.z;
  const stand = new Matrix4()
    .makeRotationFromEuler(flat ? new Euler(0, 0, Math.PI / 2) : new Euler(0, Math.PI / 2, 0))
    .multiply(new Matrix4().makeTranslation(-center.x, -center.y, -center.z));
  const meshes: InstancedMesh[] = [];
  model.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const mesh = new InstancedMesh(child.geometry, child.material, ROLL.perModel);
    mesh.frustumCulled = false;
    mesh.visible = false;
    meshes.push(mesh);
    scene.add(mesh);
  });
  return {
    layer,
    meshes,
    stand,
    radius: Math.max(spans.x, flat ? spans.z : spans.y) / 2,
    rolls: Array.from({ length: ROLL.perModel }, () => ({
      seconds: ROLL.seconds,
      from: new Vector3(),
      to: new Vector3(),
    })),
    next: 0,
  };
}

function rollMatrix(roll: Roll, carrier: Carrier): Matrix4 {
  const t = roll.seconds / ROLL.seconds;
  if (t < 0 || t >= 1) return matrix.makeScale(0, 0, 0);
  position.lerpVectors(roll.from, roll.to, t);
  position.y +=
    carrier.radius + Math.abs(Math.sin(Math.PI * ROLL.hops * t)) * ROLL.hopMeters * (1 - t);
  const meters = roll.from.distanceTo(roll.to) * t;
  const heading = Math.atan2(roll.to.x - roll.from.x, roll.to.z - roll.from.z);
  rotation.setFromEuler(euler.set(meters / carrier.radius, heading, 0));
  const shrink = Math.max(0, t - ROLL.shrinkFrom) / (1 - ROLL.shrinkFrom);
  size.setScalar(ROLL.scale * (1 + (ROLL.endScale - 1) * shrink));
  return matrix.compose(position, rotation, size).multiply(place.copy(carrier.stand));
}

export function createRollingPieces(scene: Scene, models: ModelStore) {
  const carriers = LAYERS.filter(({ id }) => ROLLING.includes(id)).flatMap((layer) =>
    layer.trashModels.map((name) => createCarrier(scene, models, layer.id, name)),
  );
  return {
    launch(layer: LayerId, count: number, from: Vector3, to: Vector3): void {
      const options = carriers.filter((carrier) => carrier.layer === layer);
      for (let i = 0; i < Math.min(count, ROLL.maxPerPull); i++) {
        const carrier = options[Math.floor(Math.random() * options.length)];
        const roll = carrier?.rolls[carrier.next];
        if (!carrier || !roll) return;
        carrier.next = (carrier.next + 1) % carrier.rolls.length;
        roll.seconds = -i * ROLL.staggerSeconds;
        roll.from.copy(from);
        roll.from.x += (Math.random() - 0.5) * ROLL.spreadMeters;
        roll.from.z += (Math.random() - 0.5) * ROLL.spreadMeters;
        roll.to.copy(to);
      }
    },
    update(dtSeconds: number): void {
      for (const carrier of carriers) {
        const busy = carrier.rolls.some((roll) => roll.seconds < ROLL.seconds);
        for (const mesh of carrier.meshes) mesh.visible = busy;
        if (!busy) continue;
        for (const [index, roll] of carrier.rolls.entries()) {
          roll.seconds = Math.min(ROLL.seconds, roll.seconds + dtSeconds);
          const placed = rollMatrix(roll, carrier);
          for (const mesh of carrier.meshes) {
            mesh.setMatrixAt(index, placed);
            mesh.instanceMatrix.needsUpdate = true;
          }
        }
      }
    },
  };
}
