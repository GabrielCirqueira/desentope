// Uma barraca sendo montada: o corte horizontal que sobe, o esticão da lona e a mercadoria caindo.
// Cada barraca tem a sua cópia do material, com o plano de corte desde o começo: assim o programa
// compila na carga, e não no meio da partida.
import { type Material, Mesh, type Object3D, Plane, Vector3 } from 'three';
import { MONTAGEM_DA_BARRACA } from '#configuracao/feira/montagem-da-barraca';

export interface MontagemDaBarraca {
  /** `segundos` desde o começo da montagem; passou da duração, está montada. */
  pose(segundos: number): void;
  dispose(): void;
}

function cortarAltura(segundos: number): number {
  let from = 0;
  let base = 0;
  for (const { fimEmSegundos, corteEmMetros } of MONTAGEM_DA_BARRACA.passos) {
    if (segundos < fimEmSegundos) {
      return base + ((segundos - from) / (fimEmSegundos - from)) * (corteEmMetros - base);
    }
    from = fimEmSegundos;
    base = corteEmMetros;
  }
  return MONTAGEM_DA_BARRACA.abertoEmMetros;
}

export function cortar(modelo: Object3D, plano: Plane): Material[] {
  const copias = new Map<Material, Material>();
  modelo.traverse((objeto) => {
    if (!(objeto instanceof Mesh) || Array.isArray(objeto.material)) return;
    const copia = copias.get(objeto.material) ?? objeto.material.clone();
    copia.clippingPlanes = [plano];
    copias.set(objeto.material, copia);
    objeto.material = copia;
  });
  return [...copias.values()];
}

export function criarMontagemDaBarraca(modelo: Object3D, yDoTerreno: number): MontagemDaBarraca {
  // Guarda o que ficar abaixo da altura `constant` (no mundo).
  const plano = new Plane(new Vector3(0, -1, 0), yDoTerreno + MONTAGEM_DA_BARRACA.abertoEmMetros);
  const materials = cortar(modelo, plano);
  return {
    pose(segundos) {
      plano.constant = yDoTerreno + cortarAltura(segundos);
      const { inicioEmSegundos, fimEmSegundos, parte } = MONTAGEM_DA_BARRACA.esticar;
      const andamento = (segundos - inicioEmSegundos) / (fimEmSegundos - inicioEmSegundos);
      modelo.scale.y =
        andamento > 0 && andamento < 1 ? 1 + Math.sin(andamento * Math.PI) * parte : 1;
    },
    dispose() {
      for (const material of materials) material.dispose();
    },
  };
}
