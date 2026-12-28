// O lixo que sai da mochila em arco e cai na caçamba enquanto se segura E.
import {
  Euler,
  InstancedMesh,
  Matrix4,
  Mesh,
  type PerspectiveCamera,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { VENDENDO } from '#configuracao/comercio/venda';
import { DESENHO_DA_VENDA } from '#configuracao/jogador/pontos-de-uso';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { limitarPedaco, medirModelo } from '#desenho/ferramentas/golpe/longe-da-camera';

const matriz = new Matrix4();
const posicao = new Vector3();
const giro = new Quaternion();
const euler = new Euler();
const tamanho = new Vector3();
const adiante = new Vector3();

interface Voo {
  /** De 0 (mochila) a 1 (caçamba); negativo é livre. */
  t: number;
  to: Vector3;
  rodopio: number;
}

interface Portador {
  meshes: InstancedMesh[];
  voos: Voo[];
  /** A maior medida do modelo, em metros. */
  tamanhoEmMetros: number;
}

function criarPortador(cena: Scene, modelos: AcervoDeModelos, indiceDaArea: number): Portador {
  const meshes: InstancedMesh[] = [];
  const nome = MATERIAIS[indiceDaArea]?.modelosDoLixo[0];
  if (!nome) return { meshes, voos: [], tamanhoEmMetros: 0 };
  modelos.pegarModelo(nome).traverse((filho) => {
    if (!(filho instanceof Mesh)) return;
    const malha = new InstancedMesh(filho.geometry, filho.material, DESENHO_DA_VENDA.pecasMaximas);
    malha.frustumCulled = false;
    malha.visible = false;
    meshes.push(malha);
    cena.add(malha);
  });
  const voos = Array.from({ length: DESENHO_DA_VENDA.pecasMaximas }, () => ({
    t: -1,
    to: new Vector3(),
    rodopio: 0,
  }));
  return { meshes, voos, tamanhoEmMetros: medirModelo(modelos.pegarModelo(nome)) };
}

export function criarVooDaVenda(cena: Scene, camera: PerspectiveCamera, modelos: AcervoDeModelos) {
  const portadores = MATERIAIS.map((_, indice) => criarPortador(cena, modelos, indice));
  const from = new Vector3();
  let proximo = 0;

  const lerMochila = (): void => {
    const { paraBaixo, adiante: paraFrente, lado } = DESENHO_DA_VENDA.inicioEmMetros;
    camera.getWorldDirection(adiante).setY(0).normalize();
    from.copy(camera.position).addScaledVector(adiante, paraFrente);
    from.x -= adiante.z * -lado;
    from.z += adiante.x * lado;
    from.y -= paraBaixo;
  };

  const colocar = (portador: Portador, indice: number, voo: Voo): void => {
    const { t, to: ate, rodopio } = voo;
    posicao.lerpVectors(from, ate, Math.max(0, t));
    posicao.y += Math.sin(Math.PI * Math.max(0, t)) * DESENHO_DA_VENDA.arcoEmMetros;
    tamanho.setScalar(t < 0 ? 0 : DESENHO_DA_VENDA.escalaDaPeca * Math.min(1, 0.4 + t * 2));
    limitarPedaco(posicao, tamanho, portador.tamanhoEmMetros, camera);
    giro.setFromEuler(euler.set(t * rodopio, rodopio, t * rodopio * 0.7));
    matriz.compose(posicao, giro, tamanho);
    for (const malha of portador.meshes) malha.setMatrixAt(indice, matriz);
  };

  const avancar = (portador: Portador, passo: number): void => {
    let voando = false;
    for (const [indice, voo] of portador.voos.entries()) {
      if (voo.t >= 0) {
        voo.t += passo;
        if (voo.t >= 1 || voo.t <= 0) voo.t = -1;
        else voando = true;
      }
      colocar(portador, indice, voo);
    }
    for (const malha of portador.meshes) {
      malha.visible = voando;
      malha.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    /** Uma peça do material sai da mochila. Sem vaga no ar, não se desenha: já há bastante. */
    lancar(indiceDaArea: number, pontoDaQueda: Vector3): void {
      const voo = portadores[indiceDaArea]?.voos.find((candidato) => candidato.t < 0);
      if (!voo) return;
      const { x, z } = DESENHO_DA_VENDA.espalhamentoEmMetros;
      // Espalha sem sorteio: o ângulo dourado nunca repete o lugar.
      proximo = (proximo + 1) % 1000;
      voo.to.copy(pontoDaQueda);
      voo.to.x += (((proximo * 0.618) % 1) - 0.5) * x;
      voo.to.z += (((proximo * 0.382) % 1) - 0.5) * z;
      voo.rodopio = 2 + ((proximo * 0.618) % 1) * 6;
      voo.t = 0;
    },
    /** `back`: soltou no meio, e o que estava no ar volta para a mochila. */
    atualizar(dtEmSegundos: number, fundo: boolean): void {
      lerMochila();
      const passo = (dtEmSegundos / VENDENDO.vooEmSegundos) * (fundo ? -1 : 1);
      for (const portador of portadores) {
        const andando = portador.meshes[0]?.visible || portador.voos.some(({ t }) => t >= 0);
        if (andando) avancar(portador, passo);
      }
    },
  };
}
