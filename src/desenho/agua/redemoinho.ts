// O redemoinho da água descendo pelo ralo.
import {
  CircleGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { DESENHO_DO_RALO as V } from '#configuracao/agua/ralo-na-tela';

const matriz = new Matrix4();

const posicao = new Vector3();

const escala = new Vector3();

const virada = new Quaternion();

const PARA_CIMA = new Vector3(0, 1, 0);

const cor = new Color();

/** A água da tela desce devagar atrás da água das regras. */
export function criarSuavizarDaAgua() {
  let mostrado = Number.NaN;
  const velocidade = V.passoEmMetros / V.quedaEmSegundos;
  return (alvo: number, dtEmSegundos: number, escoando: boolean): number => {
    if (escoando || Number.isNaN(mostrado) || Math.abs(alvo - mostrado) > V.encaixeEmMetros)
      mostrado = alvo;
    const passo = velocidade * dtEmSegundos;
    mostrado += Math.max(-passo, Math.min(passo, alvo - mostrado));
    return mostrado;
  };
}

/** Folhas e espuma rodando para dentro do ralo. */
export function criarRedemoinho(cena: Scene) {
  const w = V.redemoinho;
  const geometria = new CircleGeometry(w.sizeMeters, 5).rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({ transparent: true, depthWrite: false });
  const malha = new InstancedMesh(geometria, material, w.pecas);
  for (let i = 0; i < w.pecas; i++) {
    const folha = i % w.intervaloDaFolha === 0;
    const tom = folha
      ? (w.coresDaFolha[i % w.coresDaFolha.length] ?? w.corDaEspuma)
      : w.corDaEspuma;
    malha.setColorAt(i, cor.setHex(tom));
  }
  malha.visible = false;
  malha.frustumCulled = false;
  malha.renderOrder = 2;
  cena.add(malha);
  let tempo = -1;
  let cx = 0;
  let cz = 0;

  const colocar = (i: number, agua: number): void => {
    // Cada peça parte de um raio e de um ângulo próprios, sem sorteio.
    const semente = (i * 0.618_034) % 1;
    const progresso = (tempo / w.segundos + semente) % 1;
    const raio = w.raioEmMetros * (1 - progresso);
    const angulo =
      semente * Math.PI * 2 + (tempo + progresso * 2) * w.voltasPorSegundo * Math.PI * 2;
    posicao.set(cx + Math.cos(angulo) * raio, agua + 0.05, cz + Math.sin(angulo) * raio);
    // Nasce e morre pequena, e tudo some no fim.
    escala.setScalar(Math.sin(progresso * Math.PI) * Math.min(1, (w.segundos - tempo) * 2));
    malha.setMatrixAt(
      i,
      matriz.compose(posicao, virada.setFromAxisAngle(PARA_CIMA, angulo), escala),
    );
  };

  return {
    comecar(x: number, z: number): void {
      tempo = 0;
      cx = x;
      cz = z;
      malha.visible = true;
    },
    atualizar(agua: number, dtEmSegundos: number): void {
      if (tempo < 0) return;
      tempo += dtEmSegundos;
      if (tempo >= w.segundos) {
        tempo = -1;
        malha.visible = false;
        return;
      }
      for (let i = 0; i < w.pecas; i++) colocar(i, agua);
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
