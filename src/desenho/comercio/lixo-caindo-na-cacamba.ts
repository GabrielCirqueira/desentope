// O lixo que sai da mochila em arco e cai na caçamba enquanto se segura E (F08).
import {
  Euler,
  InstancedMesh,
  Matrix4,
  Mesh,
  type PerspectiveCamera,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { SELLING } from '#configuracao/comercio/venda';
import { SALE_VIEW } from '#configuracao/jogador/pontos-de-uso';
import { LAYERS } from '#configuracao/lixo/resistencia';
import type { ModelStore } from '#desenho/cena/modelos/carregador';

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const euler = new Euler();
const size = new Vector3();
const ahead = new Vector3();

interface Flight {
  /** De 0 (mochila) a 1 (caçamba); negativo é livre. */
  t: number;
  to: Vector3;
  spin: number;
}

interface Carrier {
  meshes: InstancedMesh[];
  flights: Flight[];
}

function createCarrier(scene: Scene, models: ModelStore, layerIndex: number): Carrier {
  const meshes: InstancedMesh[] = [];
  const name = LAYERS[layerIndex]?.trashModels[0];
  if (!name) return { meshes, flights: [] };
  models.getModel(name).traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const mesh = new InstancedMesh(child.geometry, child.material, SALE_VIEW.maxPieces);
    mesh.frustumCulled = false;
    mesh.visible = false;
    meshes.push(mesh);
    scene.add(mesh);
  });
  const flights = Array.from({ length: SALE_VIEW.maxPieces }, () => ({
    t: -1,
    to: new Vector3(),
    spin: 0,
  }));
  return { meshes, flights };
}

export function createSaleFlight(scene: Scene, camera: PerspectiveCamera, models: ModelStore) {
  const carriers = LAYERS.map((_, index) => createCarrier(scene, models, index));
  const from = new Vector3();
  let next = 0;

  const readBackpack = (): void => {
    const { down, ahead: forward, side } = SALE_VIEW.fromMeters;
    camera.getWorldDirection(ahead).setY(0).normalize();
    from.copy(camera.position).addScaledVector(ahead, forward);
    from.x -= ahead.z * -side;
    from.z += ahead.x * side;
    from.y -= down;
  };

  const place = (carrier: Carrier, index: number, flight: Flight): void => {
    const { t, to, spin } = flight;
    position.lerpVectors(from, to, Math.max(0, t));
    position.y += Math.sin(Math.PI * Math.max(0, t)) * SALE_VIEW.arcMeters;
    size.setScalar(t < 0 ? 0 : SALE_VIEW.pieceScale * Math.min(1, 0.4 + t * 2));
    rotation.setFromEuler(euler.set(t * spin, spin, t * spin * 0.7));
    matrix.compose(position, rotation, size);
    for (const mesh of carrier.meshes) mesh.setMatrixAt(index, matrix);
  };

  const advance = (carrier: Carrier, step: number): void => {
    let flying = false;
    for (const [index, flight] of carrier.flights.entries()) {
      if (flight.t >= 0) {
        flight.t += step;
        if (flight.t >= 1 || flight.t <= 0) flight.t = -1;
        else flying = true;
      }
      place(carrier, index, flight);
    }
    for (const mesh of carrier.meshes) {
      mesh.visible = flying;
      mesh.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    /** Uma peça do material sai da mochila. Sem vaga no ar, não se desenha: já há bastante. */
    launch(layerIndex: number, dropPoint: Vector3): void {
      const flight = carriers[layerIndex]?.flights.find((candidate) => candidate.t < 0);
      if (!flight) return;
      const { x, z } = SALE_VIEW.scatterMeters;
      // Espalha sem sorteio: o ângulo dourado nunca repete o lugar.
      next = (next + 1) % 1000;
      flight.to.copy(dropPoint);
      flight.to.x += (((next * 0.618) % 1) - 0.5) * x;
      flight.to.z += (((next * 0.382) % 1) - 0.5) * z;
      flight.spin = 2 + ((next * 0.618) % 1) * 6;
      flight.t = 0;
    },
    /** `back`: soltou no meio, e o que estava no ar volta para a mochila. */
    update(dtSeconds: number, back: boolean): void {
      readBackpack();
      const step = (dtSeconds / SELLING.flightSeconds) * (back ? -1 : 1);
      for (const carrier of carriers) {
        const moving = carrier.meshes[0]?.visible || carrier.flights.some(({ t }) => t >= 0);
        if (moving) advance(carrier, step);
      }
    },
  };
}
