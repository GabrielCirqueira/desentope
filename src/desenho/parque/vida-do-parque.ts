// Borboletas, passarinhos e luzes do parque.
import {
  Color,
  type Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  SphereGeometry,
} from 'three';
import { BRINQUEDOS } from '#configuracao/parque/brinquedos';
import { LUZES_DO_CORETO, VIDA_DO_PARQUE } from '#configuracao/parque/vida-do-parque';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarCriancasDoParque } from '#desenho/parque/criancas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const provisorio = new Object3D();
const tom = new Color();

/** As borboletas e os passarinhos, uma cor para cada. */
function criarBichinhos(grupo: Group) {
  const material = new MeshBasicMaterial({ color: 0xffffff });
  const malha = new InstancedMesh(
    new SphereGeometry(VIDA_DO_PARQUE.raioEmMetros, 6, 4),
    material,
    VIDA_DO_PARQUE.bichinhosMaximos,
  );
  malha.frustumCulled = false;
  for (let i = 0; i < VIDA_DO_PARQUE.bichinhosMaximos; i++) {
    malha.setColorAt(
      i,
      tom.setHex(VIDA_DO_PARQUE.cores[i % VIDA_DO_PARQUE.cores.length] ?? 0xffffff),
    );
  }
  malha.count = 0;
  grupo.add(malha);
  return malha;
}

/** As luzes em volta do coreto, apagadas. */
function criarLampadasDoCoreto(grupo: Group) {
  const lampadas = new InstancedMesh(
    new SphereGeometry(LUZES_DO_CORETO.lampadaEmMetros, 6, 4),
    new MeshBasicMaterial({ color: 0xffffff }),
    LUZES_DO_CORETO.quantidade,
  );
  lampadas.frustumCulled = false;
  lampadas.visible = false;
  for (let i = 0; i < LUZES_DO_CORETO.quantidade; i++) {
    const angulo = (i / LUZES_DO_CORETO.quantidade) * Math.PI * 2;
    provisorio.position.set(
      BRINQUEDOS.gazebo.x + Math.cos(angulo) * LUZES_DO_CORETO.raioEmMetros,
      LUZES_DO_CORETO.alturaEmMetros,
      BRINQUEDOS.gazebo.z + Math.sin(angulo) * LUZES_DO_CORETO.raioEmMetros,
    );
    provisorio.updateMatrix();
    lampadas.setMatrixAt(i, provisorio.matrix);
    lampadas.setColorAt(
      i,
      tom.setHex(LUZES_DO_CORETO.cores[i % LUZES_DO_CORETO.cores.length] ?? 0xffffff),
    );
  }
  grupo.add(lampadas);
  return lampadas;
}

/** Borboletas e passarinhos que aparecem à medida que as plantas do parque crescem. */
export function criarVidaDoParque(grupo: Group, modelos: AcervoDeModelos) {
  const plantas = dadosDaRegiao('park').consertos.filter((conserto) => conserto.plant);
  const malha = criarBichinhos(grupo);
  const lampadas = criarLampadasDoCoreto(grupo);
  const criancas = criarCriancasDoParque(grupo, modelos);
  let relogio = 0;
  return {
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      relogio += segundos;
      criancas(estado, relogio);
      // Acesas enquanto a pessoa está no coreto; piscam em ondas.
      lampadas.visible = estado.brinquedos.passeio?.id === BRINQUEDOS.gazebo.id;
      if (lampadas.visible) {
        const fase = (relogio / LUZES_DO_CORETO.piscadaEmSegundos) * Math.PI * 2;
        lampadas.scale.setScalar(1 + Math.sin(fase) * 0.12);
      }
      const colocado = plantas.filter(
        (_, i) => estado.reabertura.consertado[plantarIndice(i)],
      ).length;
      const quantidade = Math.min(
        VIDA_DO_PARQUE.bichinhosMaximos,
        Math.round((colocado / VIDA_DO_PARQUE.plantasParaTodo) * VIDA_DO_PARQUE.bichinhosMaximos),
      );
      malha.count = quantidade;
      if (quantidade === 0) return;
      for (let i = 0; i < quantidade; i++) {
        const planta = plantas[(i * 3) % Math.max(1, plantas.length)];
        if (!planta) continue;
        const angulo =
          relogio * VIDA_DO_PARQUE.voltasPorSegundo * (1 + (i % 4) * 0.35) * Math.PI * 2 + i * 1.7;
        provisorio.position.set(
          planta.x + Math.cos(angulo) * VIDA_DO_PARQUE.orbitaEmMetros,
          VIDA_DO_PARQUE.alturaEmMetros +
            Math.sin(angulo * 3.1 + i) * VIDA_DO_PARQUE.balancoEmMetros,
          planta.z + Math.sin(angulo) * VIDA_DO_PARQUE.orbitaEmMetros,
        );
        provisorio.updateMatrix();
        malha.setMatrixAt(i, provisorio.matrix);
      }
      malha.instanceMatrix.needsUpdate = true;
      if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
    },
    dispose(): void {
      malha.geometry.dispose();
      (malha.material as MeshBasicMaterial).dispose();
      malha.dispose();
      lampadas.geometry.dispose();
      (lampadas.material as MeshBasicMaterial).dispose();
      lampadas.dispose();
    },
  };
}

/** O índice do conserto da i-ésima planta, na lista de consertos do parque. */
function plantarIndice(i: number): number {
  const { consertos } = dadosDaRegiao('park');
  let visto = -1;
  for (const [indice, conserto] of consertos.entries()) {
    if (conserto.plant) visto++;
    if (visto === i) return indice;
  }
  return -1;
}

/** Quanto das plantas do parque já foi feito, para a luz e a vida em volta. */
export function parteDaPlantaDoParque(estado: EstadoDoJogo): number {
  const { consertos } = dadosDaRegiao('park');
  const total = consertos.filter((conserto) => conserto.plant).length;
  if (total === 0 || estado.regiao !== 'park') return 0;
  const pronto = consertos.filter(
    (conserto, i) => conserto.plant && estado.reabertura.consertado[i],
  ).length;
  return Math.min(1, pronto / total);
}
