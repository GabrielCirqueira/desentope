// As moedas que saltam de um objeto grande.
import { CylinderGeometry, InstancedMesh, MeshBasicMaterial, Object3D, type Scene } from 'three';
import { ESTOURO_DA_MOEDA } from '#configuracao/objetos-grandes/moedas-que-saltam';

const provisorio = new Object3D();

/** As moedas do chafariz, escondidas. */
function criarMoedas(cena: Scene) {
  const malha = new InstancedMesh(
    new CylinderGeometry(
      ESTOURO_DA_MOEDA.raioEmMetros,
      ESTOURO_DA_MOEDA.raioEmMetros,
      ESTOURO_DA_MOEDA.grossoEmMetros,
      10,
    ),
    new MeshBasicMaterial({ color: ESTOURO_DA_MOEDA.cor }),
    ESTOURO_DA_MOEDA.quantidade,
  );
  malha.visible = false;
  malha.frustumCulled = false;
  cena.add(malha);
  return malha;
}

/** Moedas que saltam e caem num ponto: uma conta só, sem guardar nada por moeda. */
export function criarEstouroDaMoeda(cena: Scene) {
  const malha = criarMoedas(cena);
  let tempo: number = ESTOURO_DA_MOEDA.segundos;
  let x = 0;
  let y = 0;
  let z = 0;
  return {
    estouro(emX: number, emY: number, emZ: number): void {
      x = emX;
      y = emY + ESTOURO_DA_MOEDA.alturaDoComecoEmMetros;
      z = emZ;
      tempo = 0;
      malha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (!malha.visible) return;
      tempo += dtEmSegundos;
      for (let i = 0; i < ESTOURO_DA_MOEDA.quantidade; i++) {
        const angulo = i * 2.4;
        const alcance = ESTOURO_DA_MOEDA.espalhamentoEmMetros * ((i % 5) / 5 + 0.3) * tempo;
        // Cada moeda sobe com uma força: juntas elas fazem um chafariz, e não uma placa.
        const elevacao =
          ESTOURO_DA_MOEDA.maisBaixoParteDaElevacao +
          (1 - ESTOURO_DA_MOEDA.maisBaixoParteDaElevacao) * ((i * 7) % 11) * 0.1;
        const paraCima =
          ESTOURO_DA_MOEDA.paraCimaEmMetrosPorSegundo * elevacao * tempo -
          0.5 * ESTOURO_DA_MOEDA.gravidade * tempo * tempo;
        provisorio.position.set(
          x + Math.cos(angulo) * alcance,
          Math.max(0.05, y + paraCima),
          z + Math.sin(angulo) * alcance,
        );
        provisorio.rotation.set(
          tempo * ESTOURO_DA_MOEDA.rodopioEmRadianosPorSegundo + i,
          angulo,
          0,
        );
        provisorio.updateMatrix();
        malha.setMatrixAt(i, provisorio.matrix);
      }
      malha.instanceMatrix.needsUpdate = true;
      malha.visible = tempo < ESTOURO_DA_MOEDA.segundos;
    },
    dispose(): void {
      cena.remove(malha);
      malha.geometry.dispose();
      (malha.material as MeshBasicMaterial).dispose();
      malha.dispose();
    },
  };
}
