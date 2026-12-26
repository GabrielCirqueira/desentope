// O aluguel que se vê: moedas voam em arco da porta da loja até o contador de dinheiro.
import {
  CylinderGeometry,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  type PerspectiveCamera,
  type Scene,
  Vector3,
} from 'three';
import { ESTOURO_DA_MOEDA } from '#configuracao/objetos-grandes/moedas-que-saltam';
import { LOJA_ABERTA } from '#configuracao/regioes/portoes-na-tela';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const ALUGUEL = LOJA_ABERTA.rent;
const provisorio = new Object3D();
const from = new Vector3();
const ate = new Vector3();

/** As moedas do aluguel, escondidas. */
function criarMoedas(cena: Scene) {
  const geometria = new CylinderGeometry(
    ESTOURO_DA_MOEDA.raioEmMetros,
    ESTOURO_DA_MOEDA.raioEmMetros,
    ESTOURO_DA_MOEDA.grossoEmMetros,
    10,
  );
  // Por cima de tudo: o caminho delas termina na tela, e não no mundo.
  const material = new MeshBasicMaterial({ color: ESTOURO_DA_MOEDA.cor, depthTest: false });
  const malha = new InstancedMesh(geometria, material, ALUGUEL.moedasMaximas);
  malha.visible = false;
  malha.frustumCulled = false;
  malha.renderOrder = 1;
  cena.add(malha);
  return malha;
}

export function criarDesenhoDoAluguel(cena: Scene, camera: PerspectiveCamera) {
  const malha = criarMoedas(cena);
  let tempo = 0;
  let moedas = 0;

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'aluguelPago') return;
      const loja = dadosDe(estado).lojas[evento.indice];
      if (!loja) return;
      const paraFora = LOJA_ABERTA.pontoDoVendedor[2];
      from.set(
        loja.x + Math.sin(loja.rotationY) * paraFora,
        loja.y + ALUGUEL.inicioEmMetros,
        loja.z + Math.cos(loja.rotationY) * paraFora,
      );
      moedas = Math.max(
        ALUGUEL.moedasMinimas,
        Math.min(ALUGUEL.moedasMaximas, Math.ceil(evento.dinheiro / 20)),
      );
      tempo = 0;
      malha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (!malha.visible) return;
      tempo += dtEmSegundos;
      camera.updateMatrixWorld();
      const [deLado, paraCima] = ALUGUEL.telaDoContador;
      ate.set(deLado, paraCima, 0.5).unproject(camera).sub(camera.position);
      ate.setLength(ALUGUEL.contadorEmMetros).add(camera.position);
      for (let i = 0; i < ALUGUEL.moedasMaximas; i++) {
        const t = Math.max(
          0,
          Math.min(1, (tempo - i * ALUGUEL.vaoEmSegundos) / ALUGUEL.vooEmSegundos),
        );
        provisorio.position.lerpVectors(from, ate, t * t);
        provisorio.position.y += Math.sin(Math.PI * t) * ALUGUEL.arcoEmMetros;
        provisorio.rotation.set(tempo * ESTOURO_DA_MOEDA.rodopioEmRadianosPorSegundo + i, i, 0);
        provisorio.scale.setScalar(i < moedas && t > 0 && t < 1 ? 1 - 0.7 * t * t : 0);
        provisorio.updateMatrix();
        malha.setMatrixAt(i, provisorio.matrix);
      }
      malha.instanceMatrix.needsUpdate = true;
      malha.visible = tempo < ALUGUEL.vooEmSegundos + moedas * ALUGUEL.vaoEmSegundos;
    },
  };
}
