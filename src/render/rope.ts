import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  MeshBasicMaterial,
  type Scene,
  Vector3,
} from 'three';
import { HOOK_VIEW } from '#configuracao/ferramentas/gancho/gancho-na-tela';

const along = new Vector3();
const side = new Vector3();
const over = new Vector3();
const UP = new Vector3(0, 1, 0);

/** Um cordão fino por uma linha de pontos. A malha nasce uma vez; só as posições mudam. */
export function createRope(scene: Scene) {
  const { ropePoints, ropeSides, ropeRadiusMeters, ropeColor } = HOOK_VIEW;
  const geometry = new BufferGeometry();
  const positions = new BufferAttribute(new Float32Array(ropePoints * ropeSides * 3), 3);
  const index: number[] = [];
  for (let ring = 0; ring < ropePoints - 1; ring++) {
    for (let s = 0; s < ropeSides; s++) {
      const a = ring * ropeSides + s;
      const b = ring * ropeSides + ((s + 1) % ropeSides);
      index.push(a, b, a + ropeSides, b, b + ropeSides, a + ropeSides);
    }
  }
  geometry.setAttribute('position', positions);
  geometry.setIndex(index);
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ color: ropeColor }));
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  const points = Array.from({ length: ropePoints }, () => new Vector3());

  return {
    points,
    setVisible(visible: boolean): void {
      mesh.visible = visible;
    },
    /** Escreve a malha a partir de `points`. */
    refresh(): void {
      for (const [i, point] of points.entries()) {
        const next = points[i + 1] ?? point;
        const before = points[i - 1] ?? point;
        along.copy(next).sub(before).normalize();
        side.crossVectors(along, UP).normalize();
        over.crossVectors(side, along);
        for (let s = 0; s < ropeSides; s++) {
          const angle = (s / ropeSides) * Math.PI * 2;
          const x = Math.cos(angle) * ropeRadiusMeters;
          const y = Math.sin(angle) * ropeRadiusMeters;
          positions.setXYZ(
            i * ropeSides + s,
            point.x + side.x * x + over.x * y,
            point.y + side.y * x + over.y * y,
            point.z + side.z * x + over.z * y,
          );
        }
      }
      positions.needsUpdate = true;
    },
  };
}
