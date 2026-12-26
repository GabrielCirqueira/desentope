// Peças comuns aos efeitos do ralo.
import {
  AdditiveBlending,
  type CylinderGeometry,
  DoubleSide,
  InstancedMesh,
  MeshBasicMaterial,
  type RingGeometry,
  type Scene,
} from 'three';
import { DESENHO_DO_RALO as V } from '#configuracao/agua/ralo-na-tela';

function brilho(opacidade: number): MeshBasicMaterial {
  return new MeshBasicMaterial({
    color: V.farol.cor,
    transparent: true,
    opacity: opacidade,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    fog: false,
  });
}

export function repetido(
  cena: Scene,
  geometria: RingGeometry | CylinderGeometry,
  quantidade: number,
) {
  const malha = new InstancedMesh(geometria, brilho(V.farol.opacidade), quantidade);
  malha.count = 0;
  malha.frustumCulled = false;
  // Depois da água, para ela não passar por cima.
  malha.renderOrder = 2;
  cena.add(malha);
  return malha;
}
