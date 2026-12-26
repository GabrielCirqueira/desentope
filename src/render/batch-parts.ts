// Peças iguais que se mexem cada uma por si (as tábuas das 8 lojas): desenhadas numa chamada só.
// Quem anima continua mexendo na peça de sempre; aqui só se copia onde ela está (F42).
import { InstancedMesh, Matrix4, Mesh, type Object3D } from 'three';
import { DRAW } from '#configuracao/qualidade/distancia-de-desenho';

const hidden = new Matrix4().makeScale(0, 0, 0);

const isShown = (object: Object3D): boolean =>
  object.visible && (!object.parent || isShown(object.parent));

export interface Batch {
  update(): void;
}

/** `parts` têm a mesma geometria e o mesmo material; deixam de ser desenhadas uma a uma. */
export function createBatch(scene: Object3D, parts: readonly Mesh[]): Batch {
  const [first] = parts;
  if (!first) return { update: () => {} };
  const mesh = new InstancedMesh(first.geometry, first.material, parts.length);
  mesh.name = `lote-${first.name}`;
  mesh.castShadow = first.castShadow;
  mesh.receiveShadow = first.receiveShadow;
  // Espalhadas pela praça: não há volume único que valha a pena testar.
  mesh.frustumCulled = false;
  for (const part of parts) part.layers.disableAll();
  scene.add(mesh);
  return {
    update() {
      let any = false;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i] as Mesh;
        const shown = isShown(part);
        if (shown) part.updateWorldMatrix(true, false);
        mesh.setMatrixAt(i, shown ? part.matrixWorld : hidden);
        any ||= shown;
      }
      mesh.visible = any;
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Junta o que se repete entre os objetos (as fachadas e os batentes das lojas). */
export function batchRepeated(scene: Object3D, roots: readonly Object3D[]): Batch[] {
  const groups = new Map<string, Mesh[]>();
  for (const root of roots) {
    root.traverse((child) => {
      if (!(child instanceof Mesh) || child instanceof InstancedMesh) return;
      if (Array.isArray(child.material) || !child.layers.mask) return;
      const key = `${child.geometry.uuid} ${child.material.uuid}`;
      const group = groups.get(key);
      if (group) group.push(child);
      else groups.set(key, [child]);
    });
  }
  return [...groups.values()]
    .filter((parts) => parts.length > 1)
    .map((parts) => createBatch(scene, parts));
}

/** No nível Leve a água só reflete o céu: nada do cenário se desenha duas vezes (F43). */
export function keepOutOfReflection(root: Object3D): void {
  root.traverse((object) => {
    if (object instanceof Mesh && object.layers.mask === 1)
      object.layers.set(DRAW.unreflectedLayer);
  });
}
