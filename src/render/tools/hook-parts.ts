import { BufferGeometry, Group, Mesh, type Object3D } from 'three';
import { HOOK_VIEW } from '#configuracao/ferramentas/gancho/gancho-na-tela';

/** Fica só com os triângulos de um lado da altura de corte; os pontos são os mesmos do original. */
function cut(source: BufferGeometry, keepBelow: boolean): BufferGeometry {
  const positions = source.getAttribute('position');
  const index = source.getIndex();
  const total = index ? index.count : positions.count;
  const at = (i: number): number => (index ? index.getX(i) : i);
  const kept: number[] = [];
  for (let i = 0; i < total; i += 3) {
    const [a, b, c] = [at(i), at(i + 1), at(i + 2)];
    const middle = (positions.getY(a) + positions.getY(b) + positions.getY(c)) / 3;
    if (middle < HOOK_VIEW.clawTopMeters === keepBelow) kept.push(a, b, c);
  }
  const geometry = new BufferGeometry();
  for (const [name, attribute] of Object.entries(source.attributes))
    geometry.setAttribute(name, attribute);
  geometry.setIndex(kept);
  return geometry;
}

/** O gancho em duas partes: `claw`, que se lança, e `rod`, que fica na mão. */
export function splitHook(model: Object3D): Group {
  const group = new Group();
  for (const [name, below] of [
    ['claw', true],
    ['rod', false],
  ] as const) {
    const part = new Group();
    part.name = name;
    model.traverse((child) => {
      if (child instanceof Mesh) part.add(new Mesh(cut(child.geometry, below), child.material));
    });
    group.add(part);
  }
  return group;
}
