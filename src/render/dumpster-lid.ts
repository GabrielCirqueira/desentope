// A tampa da caçamba, que bate no fim da venda (F08). O modelo não tem tampa: ela é montada aqui
// com a cor e o material dele.
import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  Group,
  Mesh,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SALE_VIEW } from '#configuracao/jogador/pontos-de-uso';

const { lid: LID } = SALE_VIEW;

/** A cor mais usada na caçamba, como ponto da paleta. */
function mainColor(geometry: BufferGeometry): [number, number] {
  const uv = geometry.getAttribute('uv');
  const seen = new Map<string, number>();
  let best: [number, number] = [0, 0];
  let most = 0;
  for (let i = 0; i < uv.count; i++) {
    const key = `${uv.getX(i).toFixed(4)}|${uv.getY(i).toFixed(4)}`;
    const count = (seen.get(key) ?? 0) + 1;
    seen.set(key, count);
    if (count <= most) continue;
    most = count;
    best = [uv.getX(i), uv.getY(i)];
  }
  return best;
}

/** Uma chapa com duas nervuras e um puxador, com a dobradiça na origem. */
function lidGeometry(color: [number, number]): BufferGeometry {
  const { size, ribMeters } = LID;
  const plate = new BoxGeometry(size.x, size.y, size.z).translate(0, 0, size.z / 2);
  const ribs = [-0.3, 0.3].map((share) =>
    new BoxGeometry(ribMeters, ribMeters, size.z * 0.9).translate(
      share * size.x,
      size.y / 2 + ribMeters / 2,
      size.z / 2,
    ),
  );
  const grip = new BoxGeometry(size.x * 0.3, ribMeters, ribMeters);
  grip.translate(0, 0, size.z + ribMeters / 2);
  const pieces = [plate, ...ribs, grip];
  const merged = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  const uv = merged.getAttribute('uv');
  const flat = new Float32Array(uv.count * 2);
  for (let i = 0; i < uv.count; i++) flat.set(color, i * 2);
  merged.setAttribute('uv', new BufferAttribute(flat, 2));
  return merged;
}

export function createLid(dumpster: Object3D, bin: Object3D) {
  let source: Mesh | null = null;
  bin.traverse((child) => {
    if (!source && child instanceof Mesh) source = child;
  });
  const body = source as Mesh | null;
  if (!body) throw new Error('A caçamba não tem malha');
  const mesh = new Mesh(lidGeometry(mainColor(body.geometry)), body.material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const hinge = new Group();
  hinge.name = 'tampa';
  hinge.add(mesh);
  hinge.position.set(LID.hinge.x, LID.hinge.y, LID.hinge.z);
  hinge.rotation.x = -LID.openRadians;
  dumpster.add(hinge);
  hinge.updateMatrixWorld(true);
  // -1: aberta, parada.
  let seconds = -1;

  /** O quanto está aberta: cai, quica, descansa fechada e abre devagar. */
  const angle = (): number => {
    if (seconds < LID.fallSeconds) return LID.openRadians * (1 - (seconds / LID.fallSeconds) ** 2);
    const bounced = seconds - LID.fallSeconds;
    if (bounced < LID.bounceSeconds)
      return LID.bounceRadians * Math.sin((Math.PI * bounced) / LID.bounceSeconds);
    const opening = bounced - LID.bounceSeconds - LID.restSeconds;
    if (opening <= 0) return 0;
    const share = Math.min(1, opening / LID.openSeconds);
    return LID.openRadians * share * share * (3 - 2 * share);
  };

  return {
    slam(): void {
      seconds = 0;
    },
    /** Vai vender de novo: não espera a tampa abrir sozinha. */
    open(): void {
      if (seconds < 0) return;
      const shut = LID.fallSeconds + LID.bounceSeconds + LID.restSeconds;
      if (seconds < shut) seconds = shut;
    },
    update(dtSeconds: number): void {
      if (seconds < 0) return;
      seconds += dtSeconds;
      const { fallSeconds, bounceSeconds, restSeconds, openSeconds } = LID;
      hinge.rotation.x = -angle();
      if (seconds > fallSeconds + bounceSeconds + restSeconds + openSeconds) seconds = -1;
      hinge.updateMatrix();
      hinge.updateMatrixWorld(true);
    },
  };
}
