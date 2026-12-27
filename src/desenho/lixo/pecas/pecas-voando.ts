// O voo de cada peça até a mochila.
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
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { type Material, pegarMaterial } from '#configuracao/lixo/materiais';
import { type Area, type IdDoMaterial, MATERIAIS } from '#configuracao/lixo/resistencia';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { afastarDaCamera, maiorTamanho } from '#desenho/ferramentas/golpe/longe-da-camera';

interface Voo {
  /** De 0 a 1; 1 é livre. */
  t: number;
  from: Vector3;
  to: Vector3;
  escala: number;
  rodopio: number;
  /** O desvio no meio do caminho; no golpe, para o lado. */
  desvio: Vector3;
  /** Peça de golpe: voa baixa e nunca fica grande na tela. */
  golpe: boolean;
}

interface Portador {
  indiceDaArea: number;
  estilo: Material['voo'];
  meshes: InstancedMesh[];
  voos: Voo[];
  proximo: number;
  /** A maior medida do modelo, em metros. */
  tamanhoEmMetros: number;
}

/** Quanto a peça sobe enquanto estica, antes de sair. */
const ELEVACAO_SEGURADA_EM_METROS = 0.3;
const matriz = new Matrix4();
const posicao = new Vector3();
const giro = new Quaternion();
const euler = new Euler();
const tamanho = new Vector3();

function criarPortador(
  cena: Scene,
  modelos: AcervoDeModelos,
  area: Area,
  indiceDaArea: number,
): Portador[] {
  return area.modelosDoLixo.map((nome) => {
    const meshes: InstancedMesh[] = [];
    modelos.pegarModelo(nome).traverse((filho) => {
      if (!(filho instanceof Mesh)) return;
      const malha = new InstancedMesh(filho.geometry, filho.material, SENSACAO.voando.porModelo);
      malha.frustumCulled = false;
      // Peça parada com tamanho zero ainda conta triângulos: só aparece em voo.
      malha.visible = false;
      for (let i = 0; i < SENSACAO.voando.porModelo; i++)
        malha.setMatrixAt(i, matriz.makeScale(0, 0, 0));
      meshes.push(malha);
      cena.add(malha);
    });
    const tamanhoEmMetros = new Box3()
      .setFromObject(modelos.pegarModelo(nome))
      .getSize(new Vector3())
      .length();
    const voos = Array.from({ length: SENSACAO.voando.porModelo }, () => ({
      t: 1,
      from: new Vector3(),
      to: new Vector3(),
      escala: 1,
      rodopio: 0,
      desvio: new Vector3(),
      golpe: false,
    }));
    const estilo = pegarMaterial(area.id).voo;
    return { indiceDaArea, estilo, meshes, voos, proximo: 0, tamanhoEmMetros };
  });
}

/** Curva do ponto puxado até a mochila, esticada no começo e encolhendo no fim. */
function colocar(
  voo: Voo,
  { estilo, tamanhoEmMetros }: Portador,
  camera: PerspectiveCamera,
): Matrix4 {
  const t = Math.max(0, voo.t);
  // Primeiro puxa e volta no lugar; só depois sai.
  const segurado = t < estilo.segurada ? Math.sin((Math.PI * t) / estilo.segurada) : 0;
  const viagem = Math.max(0, t - estilo.segurada) / (1 - estilo.segurada);
  posicao.lerpVectors(voo.from, voo.to, viagem * viagem);
  const pulinho = Math.abs(Math.sin(Math.PI * estilo.pulinhos * viagem));
  posicao.y +=
    pulinho *
      estilo.arcoEmMetros *
      (voo.golpe ? DESENHO_DO_GOLPE.vooDeLado.parteDoArco : 1) *
      (1 - viagem / 2) +
    segurado * ELEVACAO_SEGURADA_EM_METROS;
  posicao.addScaledVector(voo.desvio, Math.sin(Math.PI * viagem));
  const { escalaInicial, escalaFinal } = SENSACAO.voando;
  let encolhimento = voo.escala * (escalaInicial + (escalaFinal - escalaInicial) * t);
  if (voo.golpe) {
    const longe = afastarDaCamera(posicao, camera);
    encolhimento = Math.min(encolhimento, maiorTamanho(longe, camera) / tamanhoEmMetros);
  }
  const esticar = 1 + estilo.esticar * (estilo.segurada > 0 ? segurado : Math.max(0, 1 - t * 4));
  tamanho.set(encolhimento, encolhimento * esticar, encolhimento);
  if (t >= 1) tamanho.setScalar(0);
  giro.setFromEuler(euler.set(t * voo.rodopio, t * voo.rodopio * 2, 0));
  return matriz.compose(posicao, giro, tamanho);
}

function avancar(portador: Portador, dtEmSegundos: number, camera: PerspectiveCamera): void {
  const voando = portador.voos.some((voo) => voo.t < 1);
  for (const malha of portador.meshes) malha.visible = voando;
  for (const [indice, voo] of portador.voos.entries()) {
    if (voo.t >= 1) continue;
    voo.t = Math.min(1, voo.t + dtEmSegundos / portador.estilo.segundos);
    const colocado = colocar(voo, portador, camera);
    for (const malha of portador.meshes) {
      malha.setMatrixAt(indice, colocado);
      malha.instanceMatrix.needsUpdate = true;
    }
  }
}

export function criarPecasVoando(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  quantidadeDeAreas: number,
) {
  const portadores = MATERIAIS.slice(0, quantidadeDeAreas).flatMap((area, indice) =>
    criarPortador(cena, modelos, area, indice),
  );

  const lancarUm = (
    indiceDaArea: number,
    from: Vector3,
    ate: Vector3,
    espera: number,
    golpe: boolean,
  ): void => {
    const opcoes = portadores.filter((portador) => portador.indiceDaArea === indiceDaArea);
    const portador = opcoes[Math.floor(Math.random() * opcoes.length)];
    const voo = portador?.voos[portador.proximo];
    if (!portador || !voo) return;
    portador.proximo = (portador.proximo + 1) % portador.voos.length;
    const espalhamento = SENSACAO.voando.espalhamentoEmMetros;
    voo.t = -espera / portador.estilo.segundos;
    voo.from.copy(from);
    voo.from.x += (Math.random() - 0.5) * espalhamento;
    voo.from.z += (Math.random() - 0.5) * espalhamento;
    voo.to.copy(ate);
    voo.golpe = golpe;
    voo.desvio.set(0, 0, 0);
    if (golpe) {
      const lado = DESENHO_DO_GOLPE.vooDeLado.ladoEmMetros * (Math.random() < 0.5 ? -1 : 1);
      voo.desvio
        .setFromMatrixColumn(camera.matrixWorld, 0)
        .setY(0)
        .normalize()
        .multiplyScalar(lado);
      voo.from.addScaledVector(voo.desvio, 0.5);
    }
    const id = MATERIAIS[indiceDaArea]?.id as IdDoMaterial;
    voo.escala = SENSACAO.voando.escalaPorArea[id] ?? 1;
    voo.rodopio = (Math.random() - 0.5) * portador.estilo.rodopioEmRadianos;
  };

  return {
    /** `espera` em segundos: a peça fica no lugar antes de sair. Uma puxada que tira 30 peças mostra só algumas voando. */
    lancar(
      indiceDaArea: number,
      quantidade: number,
      from: Vector3,
      ate: Vector3,
      espera = 0,
      golpe = false,
    ): void {
      const mostrado = Math.min(quantidade, SENSACAO.voando.maximoPorPuxada);
      for (let i = 0; i < mostrado; i++) lancarUm(indiceDaArea, from, ate, espera, golpe);
    },
    atualizar(dtEmSegundos: number): void {
      for (const portador of portadores) avancar(portador, dtEmSegundos, camera);
    },
  };
}
