// O anel no cabo: uma cinta da cor do último marco que a ferramenta passou (5, 10, 15 e 20).
import {
  BufferAttribute,
  type BufferGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  type Object3D,
  Vector3,
} from 'three';
import { LEVEL_RINGS as RINGS } from '#configuracao/ferramentas/comum/marcos-de-nivel';

const corners = [new Vector3(), new Vector3(), new Vector3()] as const;

/** O meio e o raio do cabo na altura pedida: onde as arestas do modelo cruzam esse plano. */
function sliceAt(model: Object3D, height: number): { x: number; z: number; radius: number } {
  let [minX, maxX, minZ, maxZ] = [Infinity, -Infinity, Infinity, -Infinity];
  const cross = (a: Vector3, b: Vector3): void => {
    if (a.y > height === b.y > height) return;
    const t = (height - a.y) / (b.y - a.y);
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    [minX, maxX] = [Math.min(minX, x), Math.max(maxX, x)];
    [minZ, maxZ] = [Math.min(minZ, z), Math.max(maxZ, z)];
  };
  model.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const position = child.geometry.getAttribute('position');
    const index = child.geometry.getIndex();
    const total = index ? index.count : position.count;
    for (let i = 0; i < total; i += 3) {
      for (const [k, corner] of corners.entries())
        corner.fromBufferAttribute(position, index ? index.getX(i + k) : i + k);
      cross(corners[0], corners[1]);
      cross(corners[1], corners[2]);
      cross(corners[2], corners[0]);
    }
  });
  if (minX > maxX) return { x: 0, z: 0, radius: RINGS.minRadiusMeters };
  const radius = Math.max(maxX - minX, maxZ - minZ) / 2;
  return { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, radius };
}

/** Pinta a peça inteira com uma cor da paleta. */
function paint(geometry: BufferGeometry, cell: number): void {
  const columns = RINGS.paletteColumns;
  const u = ((cell % columns) + 0.5) / columns;
  const v = 1 - (Math.floor(cell / columns) + 0.5) / columns;
  const uv = new Float32Array(geometry.getAttribute('position').count * 2);
  for (let i = 0; i < uv.length; i += 2) uv.set([u, v], i);
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
}

/** Um anel por marco no cabo de `model`, a esta altura. Devolve quem mostra o do nível de agora. */
export function addLevelRings(model: Object3D, heightMeters: number): (level: number) => void {
  const { x, z, radius } = sliceAt(model, heightMeters);
  const wide = Math.max(RINGS.minRadiusMeters, radius * RINGS.radiusFactor);
  return addBands(model, new Vector3(x, heightMeters, z), wide, RINGS.bandMeters, 0);
}

/** O anel da máquina do Escovão fica no meio do guidão, que é deitado. */
export function addBarRings(model: Object3D): (level: number) => void {
  const { center, radiusMeters, lengthMeters } = RINGS.machineBar;
  return addBands(model, new Vector3(...center), radiusMeters, lengthMeters, Math.PI / 2);
}

function addBands(
  model: Object3D,
  center: Vector3,
  radius: number,
  lengthMeters: number,
  tiltRadians: number,
): (level: number) => void {
  let source: Mesh | null = null;
  model.traverse((child) => {
    if (!source && child instanceof Mesh) source = child;
  });
  const body = source as Mesh | null;
  if (!body) return () => {};
  const group = new Group();
  group.name = 'level-rings';
  group.position.copy(center);
  group.rotation.z = tiltRadians;
  const rings = RINGS.marks.map(({ level, cell }) => {
    const geometry = new CylinderGeometry(radius, radius, lengthMeters, RINGS.sides);
    paint(geometry, cell);
    const mesh = new Mesh(geometry, body.material);
    mesh.visible = false;
    group.add(mesh);
    return { level, mesh };
  });
  model.add(group);
  return (level) => {
    for (const [i, ring] of rings.entries()) {
      const next = rings[i + 1];
      ring.mesh.visible = level >= ring.level && (!next || level < next.level);
    }
  };
}
