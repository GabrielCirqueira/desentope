// Peças iguais que se mexem cada uma por si (as tábuas das 8 lojas): desenhadas numa chamada só.
// Quem anima continua mexendo na peça de sempre; aqui só se copia onde ela está (F42).
import { InstancedMesh, Matrix4, Mesh, type Object3D } from 'three';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';

const escondido = new Matrix4().makeScale(0, 0, 0);

const estaMostrado = (objeto: Object3D): boolean =>
  objeto.visible && (!objeto.parent || estaMostrado(objeto.parent));

export interface Lote {
  atualizar(): void;
}

/** `parts` têm a mesma geometria e o mesmo material; deixam de ser desenhadas uma a uma. */
export function criarLote(cena: Object3D, partes: readonly Mesh[]): Lote {
  const [primeiro] = partes;
  if (!primeiro) return { atualizar: () => {} };
  const malha = new InstancedMesh(primeiro.geometry, primeiro.material, partes.length);
  malha.name = `lote-${primeiro.name}`;
  malha.castShadow = primeiro.castShadow;
  malha.receiveShadow = primeiro.receiveShadow;
  // Espalhadas pela praça: não há volume único que valha a pena testar.
  malha.frustumCulled = false;
  for (const parte of partes) parte.layers.disableAll();
  cena.add(malha);
  return {
    atualizar() {
      let algum = false;
      for (let i = 0; i < partes.length; i++) {
        const parte = partes[i] as Mesh;
        const mostrado = estaMostrado(parte);
        if (mostrado) parte.updateWorldMatrix(true, false);
        malha.setMatrixAt(i, mostrado ? parte.matrixWorld : escondido);
        algum ||= mostrado;
      }
      malha.visible = algum;
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Junta o que se repete entre os objetos (as fachadas e os batentes das lojas). */
export function loteRepetido(cena: Object3D, raizes: readonly Object3D[]): Lote[] {
  const grupos = new Map<string, Mesh[]>();
  for (const raiz of raizes) {
    raiz.traverse((filho) => {
      if (!(filho instanceof Mesh) || filho instanceof InstancedMesh) return;
      if (Array.isArray(filho.material) || !filho.layers.mask) return;
      const chave = `${filho.geometry.uuid} ${filho.material.uuid}`;
      const grupo = grupos.get(chave);
      if (grupo) grupo.push(filho);
      else grupos.set(chave, [filho]);
    });
  }
  return [...grupos.values()]
    .filter((partes) => partes.length > 1)
    .map((partes) => criarLote(cena, partes));
}

/** No nível Leve a água só reflete o céu: nada do cenário se desenha duas vezes (F43). */
export function manterParaForaDeReflexo(raiz: Object3D): void {
  raiz.traverse((objeto) => {
    if (objeto instanceof Mesh && objeto.layers.mask === 1)
      objeto.layers.set(DESENHO.semReflexoArea);
  });
}
