// Madeira, pneu e metal puxados pelo gancho: saem do monte um atrás do outro e vêm rolando até a pessoa.

import {
  Box3,
  Euler,
  InstancedMesh,
  Matrix4,
  Mesh,
  type PerspectiveCamera,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { DESENHO_DO_GANCHO } from '#configuracao/ferramentas/gancho/gancho-na-tela';
import { type IdDoMaterial, MATERIAIS } from '#configuracao/lixo/resistencia';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { limitarPedaco } from '#desenho/ferramentas/golpe/longe-da-camera';

const ROLAGEM = DESENHO_DO_GANCHO.rolagem;
export const ROLANDO: readonly IdDoMaterial[] = ['wood', 'tires', 'metal'];

interface Rolagem {
  /** Segundos desde a saída; negativo espera a vez. */
  segundos: number;
  from: Vector3;
  to: Vector3;
}

interface Portador {
  area: IdDoMaterial;
  meshes: InstancedMesh[];
  /** Deixa a peça em pé, com o eixo dela na horizontal, em volta do próprio centro. */
  posicao: Matrix4;
  raio: number;
  rolos: Rolagem[];
  proximo: number;
}

const matriz = new Matrix4();
const lugar = new Matrix4();
const posicao = new Vector3();
const tamanho = new Vector3();
const giro = new Quaternion();
const euler = new Euler(0, 0, 0, 'YXZ');

function criarPortador(
  cena: Scene,
  modelos: AcervoDeModelos,
  area: IdDoMaterial,
  nome: string,
): Portador {
  const modelo = modelos.pegarModelo(nome as never);
  const caixa = new Box3().setFromObject(modelo);
  const vaos = caixa.getSize(new Vector3());
  const centro = caixa.getCenter(new Vector3());
  const plano = vaos.y <= vaos.z;
  const posicao = new Matrix4()
    .makeRotationFromEuler(plano ? new Euler(0, 0, Math.PI / 2) : new Euler(0, Math.PI / 2, 0))
    .multiply(new Matrix4().makeTranslation(-centro.x, -centro.y, -centro.z));
  const meshes: InstancedMesh[] = [];
  modelo.traverse((filho) => {
    if (!(filho instanceof Mesh)) return;
    const malha = new InstancedMesh(filho.geometry, filho.material, ROLAGEM.porModelo);
    malha.frustumCulled = false;
    malha.visible = false;
    meshes.push(malha);
    cena.add(malha);
  });
  return {
    area,
    meshes,
    posicao,
    raio: Math.max(vaos.x, plano ? vaos.z : vaos.y) / 2,
    rolos: Array.from({ length: ROLAGEM.porModelo }, () => ({
      segundos: ROLAGEM.segundos,
      from: new Vector3(),
      to: new Vector3(),
    })),
    proximo: 0,
  };
}

function rolarMatriz(rolagem: Rolagem, portador: Portador, camera: PerspectiveCamera): Matrix4 {
  const t = rolagem.segundos / ROLAGEM.segundos;
  if (t < 0 || t >= 1) return matriz.makeScale(0, 0, 0);
  posicao.lerpVectors(rolagem.from, rolagem.to, t);
  posicao.y +=
    portador.raio +
    Math.abs(Math.sin(Math.PI * ROLAGEM.pulinhos * t)) * ROLAGEM.pulinhoEmMetros * (1 - t);
  // Solta do monte com um salto e só depois rola.
  if (t < ROLAGEM.parteDoSalto)
    posicao.y += Math.sin((Math.PI * t) / ROLAGEM.parteDoSalto) * ROLAGEM.saltoEmMetros;
  const metros = rolagem.from.distanceTo(rolagem.to) * t;
  const rumo = Math.atan2(rolagem.to.x - rolagem.from.x, rolagem.to.z - rolagem.from.z);
  giro.setFromEuler(euler.set(metros / portador.raio, rumo, 0));
  const encolhimento = Math.max(0, t - ROLAGEM.encolhimentoDe) / (1 - ROLAGEM.encolhimentoDe);
  tamanho.setScalar(ROLAGEM.escala * (1 + (ROLAGEM.escalaFinal - 1) * encolhimento));
  limitarPedaco(posicao, tamanho, portador.raio * 2, camera);
  return matriz.compose(posicao, giro, tamanho).multiply(lugar.copy(portador.posicao));
}

export function criarPecasRolando(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
) {
  const portadores = MATERIAIS.filter(({ id }) => ROLANDO.includes(id)).flatMap((area) =>
    area.modelosDoLixo.map((nome) => criarPortador(cena, modelos, area.id, nome)),
  );
  return {
    lancar(area: IdDoMaterial, quantidade: number, from: Vector3, ate: Vector3): void {
      const opcoes = portadores.filter((portador) => portador.area === area);
      for (let i = 0; i < Math.min(quantidade, ROLAGEM.maximoPorPuxada); i++) {
        const portador = opcoes[Math.floor(Math.random() * opcoes.length)];
        const rolagem = portador?.rolos[portador.proximo];
        if (!portador || !rolagem) return;
        portador.proximo = (portador.proximo + 1) % portador.rolos.length;
        rolagem.segundos = -i * ROLAGEM.segundosParaEscalonar;
        rolagem.from.copy(from);
        rolagem.from.x += (Math.random() - 0.5) * ROLAGEM.espalhamentoEmMetros;
        rolagem.from.z += (Math.random() - 0.5) * ROLAGEM.espalhamentoEmMetros;
        rolagem.to.copy(ate);
      }
    },
    atualizar(dtEmSegundos: number): void {
      for (const portador of portadores) {
        const ocupado = portador.rolos.some((rolagem) => rolagem.segundos < ROLAGEM.segundos);
        for (const malha of portador.meshes) malha.visible = ocupado;
        if (!ocupado) continue;
        for (const [indice, rolagem] of portador.rolos.entries()) {
          rolagem.segundos = Math.min(ROLAGEM.segundos, rolagem.segundos + dtEmSegundos);
          const colocado = rolarMatriz(rolagem, portador, camera);
          for (const malha of portador.meshes) {
            malha.setMatrixAt(indice, colocado);
            malha.instanceMatrix.needsUpdate = true;
          }
        }
      }
    },
  };
}
