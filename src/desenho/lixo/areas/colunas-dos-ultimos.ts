// A coluna de luz das últimas coisas da região: aparece de longe e através dos objetos.
import {
  AdditiveBlending,
  CylinderGeometry,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  type Scene,
} from 'three';
import { RESTO } from '#configuracao/lixo/resto-da-area';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';
import type { EstadoDoJogo } from '#regras/partida/estado';

const matriz = new Matrix4();

export function criarColunasDosUltimos(cena: Scene) {
  const { raioEmMetros: raio, alturaEmMetros: altura, opacidade, apagaEmMetros } = RESTO.coluna;
  const geometria = new CylinderGeometry(raio, raio, altura, 12, 1, true);
  const material = new MeshBasicMaterial({
    color: RESTO.contorno.cor,
    transparent: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  });
  const colunas = new InstancedMesh(geometria, material, RESTO.quantidadeDeUltimos);
  colunas.frustumCulled = false;
  colunas.renderOrder = 2;
  colunas.count = 0;
  cena.add(colunas);
  return {
    atualizar({ resto, jogador }: EstadoDoJogo): void {
      let quantidade = 0;
      for (const { tipo, x, y, z } of resto.ultimos) {
        // O ralo tem o facho dele.
        if (tipo === 'drain' || Math.hypot(x - jogador.x, z - jogador.z) < apagaEmMetros) continue;
        colunas.setMatrixAt(quantidade++, matriz.makeTranslation(x, y + altura / 2, z));
      }
      colunas.count = quantidade;
      if (quantidade === 0) return;
      colunas.instanceMatrix.needsUpdate = true;
      material.opacity = opacidade * pegarBrilho(cena);
    },
  };
}
