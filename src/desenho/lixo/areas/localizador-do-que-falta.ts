// Mostra onde está o que falta numa área quase limpa.
import {
  AdditiveBlending,
  CylinderGeometry,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
  type Scene,
} from 'three';
import { LOCALIZADOR, ONDA } from '#configuracao/lixo/area-quase-limpa';
import type { EstadoDoJogo } from '#regras/partida/estado';

const matriz = new Matrix4();

/**
 * Localizador: nas áreas com poucas peças, cada alvo que falta ganha um feixe fino de luz, visível
 * da praça toda. Só desenho: lê o estado e nunca o muda.
 */
export function criarLocalizador(cena: Scene) {
  const geometria = new CylinderGeometry(
    LOCALIZADOR.raioEmMetros,
    LOCALIZADOR.raioEmMetros,
    LOCALIZADOR.alturaEmMetros,
    6,
    1,
    true,
  );
  const material = new MeshBasicMaterial({
    color: LOCALIZADOR.cor,
    transparent: true,
    opacity: LOCALIZADOR.opacidade,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const fachos = new InstancedMesh(geometria, material, LOCALIZADOR.fachosMaximos);
  fachos.instanceMatrix.setUsage(DynamicDrawUsage);
  fachos.frustumCulled = false;
  fachos.count = 0;
  cena.add(fachos);
  let espera = 0;

  return {
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      espera -= dtEmSegundos;
      if (espera > 0) return;
      espera = 1 / LOCALIZADOR.atualizacaoPorSegundo;
      let quantidade = 0;
      for (const alvo of estado.alvos) {
        if (
          quantidade >= LOCALIZADOR.fachosMaximos ||
          alvo.pecasRestantes === 0 ||
          alvo.tipo === 'drain'
        )
          continue;
        const area = estado.areas[alvo.area];
        if (!area || area.pecasRestantes > LOCALIZADOR.pecasRestantesNoMais) continue;
        matriz.makeTranslation(alvo.x, alvo.y + LOCALIZADOR.alturaEmMetros / 2, alvo.z);
        fachos.setMatrixAt(quantidade, matriz);
        quantidade += 1;
      }
      fachos.count = quantidade;
      fachos.instanceMatrix.needsUpdate = true;
    },
    dispose(): void {
      cena.remove(fachos);
      geometria.dispose();
      material.dispose();
      fachos.dispose();
    },
  };
}

/** A onda da área limpa: um anel claro que sai do ralo. Não tira o controle da pessoa. */
export function criarOnda(cena: Scene) {
  const geometria = new RingGeometry(1 - ONDA.parteDoAnel, 1, 48).rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({
    color: ONDA.cor,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const anel = new Mesh(geometria, material);
  anel.visible = false;
  cena.add(anel);
  let decorrido = 0;

  return {
    comecar(x: number, y: number, z: number): void {
      anel.position.set(x, y + ONDA.elevacaoEmMetros, z);
      anel.visible = true;
      decorrido = 0;
    },
    atualizar(dtEmSegundos: number): void {
      if (!anel.visible) return;
      decorrido += dtEmSegundos;
      const parte = Math.min(1, decorrido / ONDA.segundos);
      const raio = Math.max(0.01, parte * ONDA.raioEmMetros);
      anel.scale.set(raio, 1, raio);
      material.opacity = ONDA.opacidade * (1 - parte);
      if (parte >= 1) anel.visible = false;
    },
  };
}
