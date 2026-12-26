// A muda crescendo: o corte sobe (o tronco aparece antes da copa), passa um pouco do tamanho e
// volta, e caem umas folhinhas.
import {
  Box3,
  DoubleSide,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  Plane,
  PlaneGeometry,
  Vector3,
} from 'three';
import { MONTAGEM_DA_BARRACA } from '#configuracao/feira/montagem-da-barraca';
import { PLANTIO } from '#configuracao/parque/plantio';
import { cortar } from '#desenho/feira/barraca-sendo-montada';

const tamanho = new Vector3();
const provisorio = new Object3D();

export interface MontagemDaPlanta {
  /** `seconds` desde o plantio; `scale` é o tamanho final (a regada é maior). */
  pose(segundos: number, escala: number): void;
  /** As folhas que caem, soltas no grupo da região. */
  atualizar(dtEmSegundos: number): void;
  dispose(): void;
}

function criarFolhas(x: number, y: number, z: number, alturaEmMetros: number) {
  const { leaves: folhas } = PLANTIO;
  const geometria = new PlaneGeometry(folhas.sizeMeters, folhas.sizeMeters * 0.6);
  const material = new MeshBasicMaterial({ color: folhas.cor, side: DoubleSide });
  const malha = new InstancedMesh(geometria, material, folhas.quantidade);
  malha.visible = false;
  malha.frustumCulled = false;
  let tempo: number = folhas.segundos;
  return {
    malha,
    cair(): void {
      tempo = 0;
      malha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (!malha.visible) return;
      tempo += dtEmSegundos;
      for (let i = 0; i < folhas.quantidade; i++) {
        const angulo = i * 2.4;
        const alcance = folhas.espalhamentoEmMetros * (0.35 + (i % 4) * 0.2);
        const comeco = alturaEmMetros * (0.6 + (i % 5) * 0.08);
        const paraBaixo = Math.max(
          folhas.chaoEmMetros,
          comeco - folhas.quedaEmMetrosPorSegundo * tempo,
        );
        const gingado =
          Math.sin(tempo * folhas.gingadoEmHertz * Math.PI * 2 + i) * folhas.gingadoEmMetros;
        provisorio.position.set(
          x + Math.cos(angulo) * alcance + gingado,
          y + paraBaixo,
          z + Math.sin(angulo) * alcance,
        );
        provisorio.rotation.set(Math.sin(tempo * 4 + i), angulo, tempo * 2);
        provisorio.updateMatrix();
        malha.setMatrixAt(i, provisorio.matrix);
      }
      malha.instanceMatrix.needsUpdate = true;
      malha.visible = tempo < folhas.segundos;
    },
    dispose(): void {
      geometria.dispose();
      material.dispose();
      malha.dispose();
    },
  };
}

export function criarMontagemDaPlanta(grupo: Object3D, modelo: Object3D): MontagemDaPlanta {
  const yDoTerreno = modelo.position.y;
  new Box3().setFromObject(modelo).getSize(tamanho);
  const alturaEmMetros = tamanho.y;
  const plano = new Plane(new Vector3(0, -1, 0), yDoTerreno + MONTAGEM_DA_BARRACA.abertoEmMetros);
  const materials = cortar(modelo, plano);
  const folhas = criarFolhas(modelo.position.x, yDoTerreno, modelo.position.z, alturaEmMetros);
  grupo.add(folhas.malha);
  let ultimo: number | null = null;
  return {
    pose(segundos, escala) {
      const { subidaEmSegundos, crescimentoEmSegundos, passarDoPonto } = PLANTIO;
      const subida = segundos / subidaEmSegundos;
      plano.constant =
        yDoTerreno +
        (subida < 1 ? subida * alturaEmMetros * escala : MONTAGEM_DA_BARRACA.abertoEmMetros);
      const assentamento = Math.min(
        1,
        Math.max(0, (segundos - subidaEmSegundos) / (crescimentoEmSegundos - subidaEmSegundos)),
      );
      modelo.scale.setScalar(escala * (1 + Math.sin(assentamento * Math.PI) * passarDoPonto));
      // As folhas caem uma vez, quando a copa acaba de aparecer numa muda nova.
      if (ultimo !== null && ultimo < subidaEmSegundos && segundos >= subidaEmSegundos)
        folhas.cair();
      ultimo = segundos;
    },
    atualizar: folhas.atualizar,
    dispose() {
      for (const material of materials) material.dispose();
      folhas.dispose();
    },
  };
}
