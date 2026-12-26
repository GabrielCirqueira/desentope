// As peças girando para dentro da sucção.
import {
  BoxGeometry,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { CORRENTE } from '#configuracao/ferramentas/comum/sensacao-na-mao';

const matriz = new Matrix4();
const posicao = new Vector3();
const tamanho = new Vector3();
const giro = new Quaternion();
const lado = new Vector3();
const paraCima = new Vector3();
const eixo = new Vector3();
const MUNDO_PARA_CIMA = new Vector3(0, 1, 0);

export interface CorrenteDaSuccao {
  atualizar(dtEmSegundos: number, boca: Vector3 | null, from: Vector3, cor: number): void;
}

/** Ponto da espiral: abre longe do bocal e fecha ao entrar. */
function colocar(progresso: number, virada: number, from: Vector3, boca: Vector3): Matrix4 {
  const suavizado = progresso * progresso;
  const angulo = virada + progresso * CORRENTE.voltas * Math.PI * 2;
  const raio = CORRENTE.raioEmMetros * (1 - suavizado);
  posicao.lerpVectors(from, boca, suavizado);
  posicao.addScaledVector(lado, Math.cos(angulo) * raio);
  posicao.addScaledVector(paraCima, Math.sin(angulo) * raio);
  tamanho.setScalar(CORRENTE.pecaEmMetros * (1 - suavizado * 0.8));
  return matriz.compose(posicao, giro, tamanho);
}

export function criarCorrenteDaSuccao(cena: Scene): CorrenteDaSuccao {
  const material = new MeshLambertMaterial();
  const malha = new InstancedMesh(new BoxGeometry(1, 0.4, 1), material, CORRENTE.pecas);
  malha.visible = false;
  malha.frustumCulled = false;
  cena.add(malha);
  let tempo = 0;

  return {
    atualizar(dtEmSegundos, boca, from, cor) {
      malha.visible = boca !== null;
      if (!boca) return;
      tempo += dtEmSegundos;
      material.color.set(cor);
      eixo.subVectors(boca, from).normalize();
      lado.crossVectors(eixo, MUNDO_PARA_CIMA).normalize();
      paraCima.crossVectors(lado, eixo);
      for (let i = 0; i < CORRENTE.pecas; i++) {
        const progresso = (tempo / CORRENTE.segundos + i / CORRENTE.pecas) % 1;
        malha.setMatrixAt(i, colocar(progresso, i * 2.4, from, boca));
      }
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
