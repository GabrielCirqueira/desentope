// Uma barraca sendo montada: o corte horizontal que sobe, o esticão da lona e a mercadoria caindo.
// Cada barraca tem a sua cópia do material, com o plano de corte desde o começo: assim o programa
// compila na carga, e não no meio da partida.
import {
  Box3,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  Plane,
  SphereGeometry,
  Vector3,
} from 'three';
import { MONTAGEM_DA_BARRACA } from '#configuracao/feira/montagem-da-barraca';

const tamanho = new Vector3();
const lugar = new Matrix4();

export interface MontagemDaBarraca {
  /** `seconds` desde o começo da montagem; `seconds >= STALL_BUILD.seconds` é montada. */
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

/** A mercadoria de cada tipo de barraca, numa instância só, filha da barraca. */
function acrescentarMercadorias(modelo: Object3D, nome: string): InstancedMesh | null {
  const { cores, quantidade, raioEmMetros, espalhamentoEmMetros, parteDoTopo } =
    MONTAGEM_DA_BARRACA.mercadorias;
  const cor = (cores as Record<string, number | undefined>)[nome];
  if (cor === undefined) return null;
  new Box3().setFromObject(modelo).getSize(tamanho);
  const mercadorias = new InstancedMesh(
    new SphereGeometry(raioEmMetros, 8, 6),
    new MeshBasicMaterial({ color: cor }),
    quantidade,
  );
  for (let i = 0; i < quantidade; i++) {
    const angulo = (i / quantidade) * Math.PI * 2;
    const anel = i % 2 === 0 ? 1 : 0.5;
    const x = Math.cos(angulo) * espalhamentoEmMetros * anel;
    const z = Math.sin(angulo) * espalhamentoEmMetros * anel;
    mercadorias.setMatrixAt(i, lugar.makeTranslation(x, tamanho.y * parteDoTopo, z));
  }
  modelo.add(mercadorias);
  return mercadorias;
}

export function criarMontagemDaBarraca(
  modelo: Object3D,
  nome: string,
  yDoTerreno: number,
): MontagemDaBarraca {
  // Guarda o que ficar abaixo da altura `constant` (no mundo).
  const plano = new Plane(new Vector3(0, -1, 0), yDoTerreno + MONTAGEM_DA_BARRACA.abertoEmMetros);
  const materials = cortar(modelo, plano);
  const mercadorias = acrescentarMercadorias(modelo, nome);
  return {
    pose(segundos) {
      plano.constant = yDoTerreno + cortarAltura(segundos);
      const { inicioEmSegundos, fimEmSegundos, parte } = MONTAGEM_DA_BARRACA.esticar;
      const andamento = (segundos - inicioEmSegundos) / (fimEmSegundos - inicioEmSegundos);
      modelo.scale.y =
        andamento > 0 && andamento < 1 ? 1 + Math.sin(andamento * Math.PI) * parte : 1;
      if (!mercadorias) return;
      const soltura = MONTAGEM_DA_BARRACA.mercadorias;
      const queda =
        (segundos - soltura.inicioEmSegundos) /
        (MONTAGEM_DA_BARRACA.segundos - soltura.inicioEmSegundos);
      mercadorias.visible = queda > 0;
      mercadorias.position.y = soltura.quedaEmMetros * Math.max(0, 1 - Math.min(1, queda)) ** 2;
    },
    dispose() {
      for (const material of materials) material.dispose();
      if (!mercadorias) return;
      (mercadorias.material as Material).dispose();
      mercadorias.dispose();
    },
  };
}
