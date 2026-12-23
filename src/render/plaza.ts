import { Mesh, MeshStandardMaterial, Path, type Scene, Shape, ShapeGeometry } from 'three';
import { LIGHTING } from '../config/lighting';
import { SLOTTED_PROPS, STREET } from '../config/plaza-layout';
import type { ModelStore } from './model-loader';
import { castShadows, freeze } from './static-object';

function square(path: Path, half: number): void {
  path.moveTo(-half, -half);
  path.lineTo(half, -half);
  path.lineTo(half, half);
  path.lineTo(-half, half);
  path.closePath();
}

function createStreet(): Mesh {
  const shape = new Shape();
  square(shape, STREET.sizeMeters / 2);
  const hole = new Path();
  square(hole, STREET.holeHalfMeters);
  shape.holes.push(hole);
  const street = new Mesh(
    new ShapeGeometry(shape),
    new MeshStandardMaterial({ color: LIGHTING.streetColor, roughness: 1 }),
  );
  street.rotation.x = -Math.PI / 2;
  street.position.y = STREET.heightMeters;
  street.receiveShadow = true;
  return street;
}

/** Cenário e pontos de uso, posicionados pelos encaixes dos modelos. */
export function addPlaza(scene: Scene, models: ModelStore): void {
  for (const name of ['plaza-floor', 'sidewalk'] as const) {
    const base = models.getModel(name);
    castShadows(base);
    freeze(base);
    scene.add(base);
  }
  for (const prop of SLOTTED_PROPS) {
    const slot = models.getSlots(prop.from).get(prop.slot);
    if (!slot) throw new Error(`Encaixe ${prop.slot} não existe em ${prop.from}`);
    const object = models.getModel(prop.model).clone();
    object.name = prop.model;
    object.position.copy(slot.position);
    object.position.y += prop.liftMeters;
    object.rotation.y = prop.rotationY;
    castShadows(object);
    freeze(object);
    scene.add(object);
  }
  const street = createStreet();
  freeze(street);
  scene.add(street);
}
