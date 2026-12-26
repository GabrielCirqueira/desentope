// O papel picado da festa.
import {
  Color,
  DoubleSide,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { PAPEL_COLORIDO } from '#configuracao/final/cena-final';

const matriz = new Matrix4();
const posicao = new Vector3();
const giro = new Quaternion();
const euler = new Euler();
const tamanho = new Vector3(1, 1, 1);

/** Papel caindo sobre a praça. A queda é uma conta: nada é guardado por pedaço. */
export function criarPapelColorido(cena: Scene) {
  const malha = new InstancedMesh(
    new PlaneGeometry(PAPEL_COLORIDO.sizeMeters, PAPEL_COLORIDO.sizeMeters / 2),
    new MeshBasicMaterial({ side: DoubleSide }),
    PAPEL_COLORIDO.quantidade,
  );
  const cor = new Color();
  for (let i = 0; i < PAPEL_COLORIDO.quantidade; i++) {
    malha.setColorAt(i, cor.set(PAPEL_COLORIDO.cores[i % PAPEL_COLORIDO.cores.length] ?? 0xffffff));
  }
  malha.visible = false;
  malha.frustumCulled = false;
  cena.add(malha);
  let tempo = 0;

  const colocar = (i: number): void => {
    // Espalha em espiral, para cobrir o disco sem sorteio.
    const raio = PAPEL_COLORIDO.raioEmMetros * Math.sqrt((i + 0.5) / PAPEL_COLORIDO.quantidade);
    const angulo = i * 2.4;
    const atraso = (i % 17) / 17;
    const queda = Math.max(0, tempo - atraso) * PAPEL_COLORIDO.quedaEmMetrosPorSegundo;
    posicao.set(
      Math.cos(angulo) * raio + Math.sin(tempo * 2 + i) * 0.3,
      Math.max(0.05, PAPEL_COLORIDO.alturaEmMetros + (i % 11) * 0.3 - queda),
      Math.sin(angulo) * raio,
    );
    giro.setFromEuler(euler.set(tempo * 3 + i, i, tempo * 2));
    malha.setMatrixAt(i, matriz.compose(posicao, giro, tamanho));
  };

  return {
    estouro(): void {
      tempo = 0;
      malha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (!malha.visible) return;
      tempo += dtEmSegundos;
      for (let i = 0; i < PAPEL_COLORIDO.quantidade; i++) colocar(i);
      malha.instanceMatrix.needsUpdate = true;
      malha.visible = tempo < PAPEL_COLORIDO.segundos;
    },
  };
}
