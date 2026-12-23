import { Euler, InstancedMesh, Matrix4, Mesh, Quaternion, type Scene, Vector3 } from 'three';
import { FEEL } from '../config/feel';
import { LAYERS, type Layer, type LayerId } from '../config/layers';
import { getMaterial, type Material } from '../config/materials';
import { LOOSE_BY_LAYER, LOOSE_DEFAULT } from '../config/pile';
import type { ModelStore } from './model-loader';

interface Flight {
  /** De 0 a 1; 1 é livre. */
  t: number;
  from: Vector3;
  to: Vector3;
  scale: number;
  spin: number;
}

interface Carrier {
  layerIndex: number;
  style: Material['flight'];
  meshes: InstancedMesh[];
  flights: Flight[];
  next: number;
}

/** Quanto a peça sobe enquanto estica, antes de sair. */
const HELD_LIFT_METERS = 0.3;
const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const euler = new Euler();
const size = new Vector3();

function createCarrier(
  scene: Scene,
  models: ModelStore,
  layer: Layer,
  layerIndex: number,
): Carrier[] {
  return layer.trashModels.map((name) => {
    const meshes: InstancedMesh[] = [];
    models.getModel(name).traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const mesh = new InstancedMesh(child.geometry, child.material, FEEL.flying.perModel);
      mesh.frustumCulled = false;
      // Peça parada com tamanho zero ainda conta triângulos: só aparece em voo.
      mesh.visible = false;
      for (let i = 0; i < FEEL.flying.perModel; i++) mesh.setMatrixAt(i, matrix.makeScale(0, 0, 0));
      meshes.push(mesh);
      scene.add(mesh);
    });
    const flights = Array.from({ length: FEEL.flying.perModel }, () => ({
      t: 1,
      from: new Vector3(),
      to: new Vector3(),
      scale: 1,
      spin: 0,
    }));
    const style = getMaterial(layer.id).flight;
    return { layerIndex, style, meshes, flights, next: 0 };
  });
}

/** Curva do ponto puxado até a mochila, esticada no começo e encolhendo no fim. */
function place(flight: Flight, style: Material['flight']): Matrix4 {
  const t = flight.t;
  // Primeiro puxa e volta no lugar; só depois sai.
  const held = t < style.hold ? Math.sin((Math.PI * t) / style.hold) : 0;
  const travel = Math.max(0, t - style.hold) / (1 - style.hold);
  position.lerpVectors(flight.from, flight.to, travel * travel);
  const hop = Math.abs(Math.sin(Math.PI * style.hops * travel));
  position.y += hop * style.arcMeters * (1 - travel / 2) + held * HELD_LIFT_METERS;
  const { startScale, endScale } = FEEL.flying;
  const shrink = flight.scale * (startScale + (endScale - startScale) * t);
  const stretch = 1 + style.stretch * (style.hold > 0 ? held : Math.max(0, 1 - t * 4));
  size.set(shrink, shrink * stretch, shrink);
  if (t >= 1) size.setScalar(0);
  rotation.setFromEuler(euler.set(t * flight.spin, t * flight.spin * 2, 0));
  return matrix.compose(position, rotation, size);
}

function advance(carrier: Carrier, dtSeconds: number): void {
  const flying = carrier.flights.some((flight) => flight.t < 1);
  for (const mesh of carrier.meshes) mesh.visible = flying;
  for (const [index, flight] of carrier.flights.entries()) {
    if (flight.t >= 1) continue;
    flight.t = Math.min(1, flight.t + dtSeconds / carrier.style.seconds);
    const placed = place(flight, carrier.style);
    for (const mesh of carrier.meshes) {
      mesh.setMatrixAt(index, placed);
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

export function createFlyingPieces(scene: Scene, models: ModelStore, layerCount: number) {
  const carriers = LAYERS.slice(0, layerCount).flatMap((layer, index) =>
    createCarrier(scene, models, layer, index),
  );

  const launchOne = (layerIndex: number, from: Vector3, to: Vector3): void => {
    const options = carriers.filter((carrier) => carrier.layerIndex === layerIndex);
    const carrier = options[Math.floor(Math.random() * options.length)];
    const flight = carrier?.flights[carrier.next];
    if (!carrier || !flight) return;
    carrier.next = (carrier.next + 1) % carrier.flights.length;
    const spread = FEEL.flying.scatterMeters;
    flight.t = 0;
    flight.from.copy(from);
    flight.from.x += (Math.random() - 0.5) * spread;
    flight.from.z += (Math.random() - 0.5) * spread;
    flight.to.copy(to);
    const id = LAYERS[layerIndex]?.id as LayerId;
    flight.scale = (LOOSE_BY_LAYER[id] ?? LOOSE_DEFAULT).scale;
    flight.spin = (Math.random() - 0.5) * carrier.style.spinRadians;
  };

  return {
    /** Uma puxada que tira 30 peças mostra só algumas voando. */
    launch(layerIndex: number, count: number, from: Vector3, to: Vector3): void {
      const shown = Math.min(count, FEEL.flying.maxPerPull);
      for (let i = 0; i < shown; i++) launchOne(layerIndex, from, to);
    },
    update(dtSeconds: number): void {
      for (const carrier of carriers) advance(carrier, dtSeconds);
    },
  };
}
