// O quadriculado de que as malhas da lama são feitas.
import { BufferAttribute, BufferGeometry } from 'three';

/** Um quadriculado em pé de igual com o chão, de `x0` a `x1`; `folha` vai na altura. */
function acrescentarQuadriculado(
  pontos: number[],
  faces: number[],
  [x0, x1, z0, z1]: readonly [number, number, number, number],
  partes: number,
  folha: number,
): void {
  const primeiro = pontos.length / 3;
  for (let j = 0; j <= partes; j++)
    for (let i = 0; i <= partes; i++)
      pontos.push(x0 + ((x1 - x0) * i) / partes, folha, z0 + ((z1 - z0) * j) / partes);
  for (let j = 0; j < partes; j++)
    for (let i = 0; i < partes; i++) {
      const a = primeiro + j * (partes + 1) + i;
      const b = a + partes + 1;
      faces.push(a, b, a + 1, a + 1, b, b + 1);
    }
}

export type Retangulo = readonly [x0: number, x1: number, z0: number, z1: number];

export function criarGeometria(
  retangulo: Retangulo,
  partes: number,
  folha: number,
): BufferGeometry {
  const pontos: number[] = [];
  const faces: number[] = [];
  acrescentarQuadriculado(pontos, faces, retangulo, partes, folha);
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new BufferAttribute(new Float32Array(pontos), 3));
  geometria.setIndex(new BufferAttribute(new Uint32Array(faces), 1));
  return geometria;
}
