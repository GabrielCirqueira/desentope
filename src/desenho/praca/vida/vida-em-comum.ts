// O que os sinais de vida da praça usam em comum: área de cada ponto, volta aos poucos e malhas repetidas.

import { type BufferGeometry, InstancedMesh, type MeshBasicMaterial, type Scene } from 'three';
import { REABERTURA as R } from '#configuracao/lixo/area-quase-limpa';
import { CENTROS_DA_AREA } from '#configuracao/lixo/espalhamento';
import type { ItemDoMapa } from '#configuracao/regioes/mapa';

export function areaDe(x: number, z: number): number {
  let melhor = 0;
  let distancia = Number.POSITIVE_INFINITY;
  for (const [area, [cx, cz]] of CENTROS_DA_AREA.entries()) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < distancia) [melhor, distancia] = [area, d];
  }
  return melhor;
}

export const comNome = (item: ItemDoMapa, nomes: readonly string[]): boolean =>
  nomes.includes(item.model.split('/').pop() ?? item.model);

/** Vai de onde está até o valor pedido no tempo da mudança; na primeira vez, direto (jogo aberto). */
export function criarSuavizar(tamanho: number) {
  const valor = new Float32Array(tamanho);
  let fresco = true;
  return {
    valor,
    passo(meta: (i: number) => number, dtEmSegundos: number): void {
      const maximo = fresco ? 1 : dtEmSegundos / R.mudancaEmSegundos;
      for (let i = 0; i < tamanho; i++) {
        valor[i] = (valor[i] ?? 0) + Math.max(-maximo, Math.min(maximo, meta(i) - (valor[i] ?? 0)));
      }
      fresco = false;
    },
  };
}

export function reserva(
  cena: Scene,
  geometria: BufferGeometry,
  material: MeshBasicMaterial,
  quantidade: number,
) {
  const malha = new InstancedMesh(geometria, material, quantidade);
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  return malha;
}

export function confirmar(malha: InstancedMesh, visivel: boolean): void {
  malha.visible = visivel;
  malha.instanceMatrix.needsUpdate = true;
}
