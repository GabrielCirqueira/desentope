// Montagem da praça. Posições dos objetos principais vêm dos encaixes dos modelos;
// aqui ficam só a ligação encaixe → modelo, os giros e o que não tem encaixe.
import type { ModelName } from './models';

export interface SlottedProp {
  model: ModelName;
  from: 'plaza-floor' | 'sidewalk';
  slot: string;
  rotationY: number;
  liftMeters: number;
}

const HALF_TURN = Math.PI;
const QUARTER = Math.PI / 2;

const floor = (model: ModelName, slot: string, rotationY = 0, liftMeters = 0): SlottedProp => ({
  model,
  from: 'plaza-floor',
  slot,
  rotationY,
  liftMeters,
});
const walk = (model: ModelName, slot: string, rotationY: number): SlottedProp => ({
  model,
  from: 'sidewalk',
  slot,
  rotationY,
  liftMeters: 0,
});

export const SLOTTED_PROPS: readonly SlottedProp[] = [
  floor('drain', 'slot-drain'),
  floor('pipe', 'slot-drain'),
  floor('newsstand', 'slot-newsstand'),
  floor('car', 'slot-car', 0.5),
  floor('bench', 'slot-bench-left', QUARTER),
  floor('bench', 'slot-bench-right', -QUARTER),
  floor('bicycle', 'slot-bicycle', 0.9),
  floor('planter', 'slot-planter'),
  // A árvore fica plantada dentro do canteiro.
  floor('tree', 'slot-planter', 0, 0.66),
  floor('lamp-post', 'slot-lamp-post'),
  walk('dumpster', 'slot-dumpster', HALF_TURN),
  walk('shop', 'slot-shop', HALF_TURN),
  walk('shelf', 'slot-shelf', HALF_TURN),
  walk('vacuum-truck', 'slot-truck', -QUARTER),
];

export interface Placement {
  x: number;
  y: number;
  z: number;
  rotationY: number;
}

const BUILDING_Y = 4.35;
const BUILDING_EDGE = 28.8;
const STREET_Y = 4.52;

const at = (x: number, y: number, z: number, rotationY = 0): Placement => ({ x, y, z, rotationY });
const back = (x: number) => at(x, BUILDING_Y, -BUILDING_EDGE);
const front = (x: number) => at(x, BUILDING_Y, BUILDING_EDGE, HALF_TURN);
const left = (z: number) => at(-BUILDING_EDGE, BUILDING_Y, z, QUARTER);
const right = (z: number) => at(BUILDING_EDGE, BUILDING_Y, z, -QUARTER);

/** Modelos repetidos: desenhados com InstancedMesh. */
export const REPEATED_PROPS: ReadonlyArray<{ model: ModelName; places: readonly Placement[] }> = [
  {
    model: 'building-a',
    places: [back(-14.5), back(19), front(-4), front(29), left(3), right(3)],
  },
  {
    model: 'building-b',
    places: [
      back(-4),
      back(29),
      front(-26),
      front(7.5),
      left(-20),
      left(14),
      right(-20),
      right(14),
    ],
  },
  {
    model: 'building-c',
    places: [back(-26), back(7.5), front(-14.5), front(19), left(-9), right(-9)],
  },
  { model: 'cone', places: [at(-5.2, STREET_Y, -20.2), at(4.6, STREET_Y, -20.2)] },
  {
    model: 'trash-bin',
    places: [at(-19.6, STREET_Y, -8, QUARTER), at(19.6, STREET_Y, 6, -QUARTER)],
  },
];

/** Asfalto por fora da calçada, para não aparecer o vazio. */
export const STREET = { sizeMeters: 180, holeHalfMeters: 24.05, heightMeters: 4.2 } as const;
