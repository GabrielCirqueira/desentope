// As malhas repetidas de uma reserva e a escrita de cada lugar nelas.

import type { Scene } from 'three';
import { Color, InstancedMesh, type Material, Matrix4, Mesh, type Object3D } from 'three';
import { CAMADA } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

const matrizDoLugar = new Matrix4();

const tom = new Color();

export interface OpcoesDaReservaDaInstancia {
  castShadow: boolean;
  /** Camada de desenho: o que é pequeno fica fora do reflexo da água. */
  area?: number | undefined;
  /** Material próprio (a sujeira usa um com deslocamento de profundidade). */
  material?: Material | undefined;
  /** Monte: a cor da instância guarda o realce e a altura da lama, não uma cor. */
  coberto?: boolean;
}

export function criarMalhas(
  origem: Object3D,
  capacidade: number,
  opcoes: OpcoesDaReservaDaInstancia,
): { meshes: InstancedMesh[]; partes: Matrix4[] } {
  const meshes: InstancedMesh[] = [];
  const partes: Matrix4[] = [];
  origem.updateMatrixWorld(true);
  origem.traverse((filho) => {
    if (!(filho instanceof Mesh)) return;
    const malha = new InstancedMesh(filho.geometry, opcoes.material ?? filho.material, capacidade);
    // A vista é testada alvo por alvo, em targets-view: o volume único seria o da praça toda.
    malha.frustumCulled = false;
    malha.castShadow = opcoes.castShadow;
    malha.layers.set(opcoes.area ?? 0);
    malha.visible = false;
    // A cor por instância nasce junto, em branco: criá-la só no primeiro realce recompilaria o material.
    malha.setColorAt(0, tom.setScalar(1));
    meshes.push(malha);
    partes.push(filho.matrixWorld.clone());
  });
  return { meshes, partes };
}

export function escreverLugar(
  meshes: InstancedMesh[],
  partes: Matrix4[],
  lugar: number,
  matriz: Matrix4,
): void {
  for (const [i, malha] of meshes.entries()) {
    const parte = partes[i];
    if (parte) malha.setMatrixAt(lugar, matrizDoLugar.multiplyMatrices(matriz, parte));
  }
}

/** Muda o realce; no monte, a altura da lama continua. */
export function pintarLugar(
  meshes: InstancedMesh[],
  lugar: number,
  brilho: number,
  coberto: boolean,
): void {
  for (const malha of meshes) {
    if (coberto) {
      malha.getColorAt(lugar, tom);
      tom.r = brilho;
    } else tom.setScalar(brilho);
    malha.setColorAt(lugar, tom);
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
  }
}

/** Leva a matriz e a cor de um lugar para outro. */
export function copiarLugarDaMalha(meshes: InstancedMesh[], from: number, ate: number): void {
  for (const malha of meshes) {
    malha.getMatrixAt(from, matrizDoLugar);
    malha.setMatrixAt(ate, matrizDoLugar);
    malha.getColorAt(from, tom);
    malha.setColorAt(ate, tom);
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
  }
}

/** Anota na cor da peça quanto de lama ainda a cobre. */
export function pintarCamada(
  meshes: readonly InstancedMesh[],
  lugar: number,
  metros: number,
): void {
  for (const malha of meshes) {
    malha.getColorAt(lugar, tom);
    tom.g = Math.min(1, metros / CAMADA.cheioEmMetros);
    malha.setColorAt(lugar, tom);
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
  }
}

/** Mostra só os lugares ocupados. */
export function publicarMalhas(meshes: readonly InstancedMesh[], quantidade: number): void {
  for (const malha of meshes) {
    malha.count = quantidade;
    malha.visible = quantidade > 0;
    malha.instanceMatrix.needsUpdate = true;
  }
}

export function soltarMalhas(cena: Scene, meshes: readonly InstancedMesh[]): void {
  for (const malha of meshes) {
    cena.remove(malha);
    malha.dispose();
  }
}
