// Uma peça que se vê quebrar (F05): inteira, com riscos, e depois em pedaços que caem.
import {
  Box3,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  Vector3,
} from 'three';
import { GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { SWING_VIEW } from '#configuracao/ferramentas/golpe/golpe-na-tela';

type Spec = (typeof SWING_VIEW.pieces)[keyof typeof SWING_VIEW.pieces];

interface Chunk {
  object: Object3D;
  home: Vector3;
}

export interface Breakable {
  /** A peça inteira, em pé, com a base em zero e a frente para +Z. */
  whole: Group;
  /** Mostra esta parte dos riscos, de 0 a 1. */
  setCracks(share: number): void;
  /** Os pedaços, com a mesma base. */
  debris: Group;
  /** Põe os pedaços onde estão `seconds` depois de quebrar. */
  fall(seconds: number): void;
}

const point = new Vector3();

/** Traz o modelo para a posição de uso: em pé se for preciso, no tamanho e centrado na base. */
function bake(source: Mesh, spec: Spec, box: Box3): BufferGeometry {
  const geometry = source.geometry.index ? source.geometry.toNonIndexed() : source.geometry.clone();
  source.updateMatrixWorld();
  geometry.applyMatrix4(source.matrixWorld).applyMatrix4(basisOf(spec));
  const middle = box.getCenter(new Vector3());
  geometry.translate(-middle.x, -box.min.y, -middle.z);
  geometry.computeVertexNormals();
  return geometry;
}

/** De pé, o comprimento do modelo vira a altura: a tora abre de lado a lado, o bloco mostra a face lisa. */
function basisOf(spec: Spec): Matrix4 {
  const basis = new Matrix4();
  const up = new Vector3(0, 1, 0);
  const front = new Vector3(0, 0, 1);
  if (spec.stance === 'log') basis.makeBasis(up, front, new Vector3(1, 0, 0));
  else basis.makeBasis(up, new Vector3(-1, 0, 0), front);
  return basis.premultiply(new Matrix4().makeScale(spec.scale, spec.scale, spec.scale));
}

/** O canto que dá a cor do miolo: um ponto da ponta de cima, onde a madeira já está cortada. */
function innerCorner(geometry: BufferGeometry): number {
  const positions = geometry.getAttribute('position');
  const normals = geometry.getAttribute('normal');
  let best = 0;
  let score = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < positions.count; i++) {
    const value = normals.getY(i) * 10 + positions.getY(i);
    if (value > score) {
      score = value;
      best = i;
    }
  }
  return best;
}

/** Aperta a peça dentro de uma célula: o que passa da borda vira a face do corte. */
function cell(source: BufferGeometry, limits: Box3, home: Vector3): BufferGeometry {
  const geometry = source.clone();
  const positions = geometry.getAttribute('position');
  const inner = innerCorner(source);
  for (let i = 0; i < positions.count; i += 3) {
    let outside = 0;
    for (let k = i; k < i + 3; k++) {
      point.fromBufferAttribute(positions, k);
      if (!limits.containsPoint(point)) outside++;
      limits.clampPoint(point, point);
      positions.setXYZ(k, point.x - home.x, point.y - home.y, point.z - home.z);
    }
    if (outside === 3) paintAs(geometry, i, inner);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function paintAs(geometry: BufferGeometry, triangle: number, from: number): void {
  for (const name of ['uv', 'color']) {
    const attribute = geometry.getAttribute(name);
    if (!attribute) continue;
    for (let k = triangle; k < triangle + 3; k++) {
      for (let c = 0; c < attribute.itemSize; c++) {
        attribute.setComponent(k, c, attribute.getComponent(from, c));
      }
    }
  }
}

/** Riscos em ziguezague que saem do ponto da batida para as bordas, na face da frente. */
function createCracks(box: Box3): Mesh<BufferGeometry, MeshBasicMaterial> {
  const { cracks, crackWidthMeters, crackSteps, crackZigzagRadians } = SWING_VIEW;
  const width = box.max.x - box.min.x;
  const height = box.max.y - box.min.y;
  const vertices: number[] = [];
  /** Um trecho que afina de `wide` até `thin`. */
  const line = (from: number[], to: number[], wide: number, thin: number): void => {
    const [x0 = 0, y0 = 0] = from;
    const [x1 = 0, y1 = 0] = to;
    const length = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / length;
    const ny = (x1 - x0) / length;
    const corner = (x: number, y: number, half: number) => [x + nx * half, y + ny * half, 0];
    const [a, b] = [corner(x0, y0, wide), corner(x0, y0, -wide)];
    const [c, d] = [corner(x1, y1, thin), corner(x1, y1, -thin)];
    vertices.push(...a, ...b, ...c, ...c, ...b, ...d);
  };
  for (let i = 0; i < cracks; i++) {
    // O ângulo áureo espalha os riscos sem deixar desenho simétrico.
    const angle = i * GESTURES.rake.goldenAngleRadians + 1;
    let from = [0, height * SWING_VIEW.crackCenterShare];
    for (let k = 1; k <= crackSteps; k++) {
      const bend = angle + (k % 2 === 0 ? crackZigzagRadians : -crackZigzagRadians);
      const step = height / 2 / crackSteps;
      const x = (from[0] ?? 0) + Math.cos(bend) * step;
      const y = (from[1] ?? 0) + Math.sin(bend) * step;
      const to = [Math.max(-width / 2, Math.min(width / 2, x)), Math.max(0, Math.min(height, y))];
      line(
        from,
        to,
        crackWidthMeters * (1 - (k - 1) / crackSteps),
        crackWidthMeters * (1 - k / crackSteps),
      );
      from = to;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setDrawRange(0, 0);
  const mesh = new Mesh(
    geometry,
    new MeshBasicMaterial({ color: SWING_VIEW.crackColor, side: DoubleSide }),
  );
  mesh.position.z = box.max.z + SWING_VIEW.crackLiftMeters;
  return mesh;
}

export function createBreakable(model: Object3D, spec: Spec): Breakable {
  const box = new Box3().setFromObject(model).applyMatrix4(basisOf(spec));
  const parts: { geometry: BufferGeometry; source: Mesh }[] = [];
  model.traverse((child) => {
    if (child instanceof Mesh) parts.push({ geometry: bake(child, spec, box), source: child });
  });
  const size = box.getSize(new Vector3());
  const local = new Box3(
    new Vector3(-size.x / 2, 0, -size.z / 2),
    new Vector3(size.x / 2, size.y, size.z / 2),
  );
  const whole = new Group();
  for (const { geometry, source } of parts) whole.add(new Mesh(geometry, source.material));
  const cracks = createCracks(local);
  if (spec.stance === 'slab') whole.add(cracks);

  const debris = new Group();
  const chunks: Chunk[] = [];
  const [cx, cy, cz] = spec.cells;
  for (let i = 0; i < cx * cy * cz; i++) {
    const at = [i % cx, Math.floor(i / cx) % cy, Math.floor(i / (cx * cy))] as const;
    const step = new Vector3(size.x / cx, size.y / cy, size.z / cz);
    const min = new Vector3(...at).multiply(step).add(local.min);
    const limits = new Box3(min, min.clone().add(step));
    const home = limits.getCenter(new Vector3());
    const object = new Group();
    for (const { geometry, source } of parts) {
      object.add(new Mesh(cell(geometry, limits, home), source.material));
    }
    debris.add(object);
    chunks.push({ object, home });
  }

  return {
    whole,
    debris,
    setCracks(share) {
      const shown = Math.ceil(share * SWING_VIEW.cracks);
      cracks.geometry.setDrawRange(0, shown * SWING_VIEW.crackSteps * 6);
    },
    fall(seconds) {
      const v = SWING_VIEW;
      const t = seconds / v.breakSeconds;
      const shrink = 1 - Math.max(0, t - v.shrinkFrom) / (1 - v.shrinkFrom);
      for (const [i, { object, home }] of chunks.entries()) {
        const side = home.x === 0 ? 0.3 * (i % 2 === 0 ? 1 : -1) : Math.sign(home.x);
        const lift = v.liftMetersPerSecond * (home.y > size.y / 2 ? 1 : 0.6);
        const y = home.y + lift * seconds - (v.gravityMetersPerSecond * seconds * seconds) / 2;
        const rest = Math.min(size.x, size.y) / 4;
        const turn = Math.min(Math.PI / 2, v.tumbleRadiansPerSecond * seconds);
        const out = Math.min(seconds, 0.6) * v.spreadMetersPerSecond;
        object.position.set(home.x + side * out, Math.max(rest, y), home.z + (i % 3) * 0.2 * out);
        object.rotation.set(0, 0, -side * turn);
        object.scale.setScalar(Math.max(0, shrink));
      }
    },
  };
}
