// Os torrões em que a onda se desfaz: voam, grudam achatados no chão e somem. Reserva fixa.
import {
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  type Object3D,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { TORROES } from '#configuracao/lodo/sensacao-de-limpar';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarMaterialDaLama } from '#desenho/lodo/lama/material-da-lama';
import {
  FRAGMENTO_DA_ONDA,
  FRAGMENTO_LEVE_DA_ONDA,
  VERTICE_DO_TORRAO,
} from '#desenho/lodo/onda/sombreador-da-onda';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';

const matriz = new Matrix4();
const lugar = new Vector3();
const tamanho = new Vector3();
const giro = new Quaternion();
const EIXO = new Vector3(0.6, 0.5, 0.62).normalize();
const entre = ({ de, ate }: { de: number; ate: number }): number => de + Math.random() * (ate - de);

export interface Torrao {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  raio: number;
  /** Já caiu: não se mexe mais, só some. */
  caido: boolean;
  /** De 1 a 0, contado depois de cair. */
  vida: number;
}

export const criarTorrao = (): Torrao => ({
  ...{ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
  ...{ raio: 0, caido: true, vida: 0 },
});

/** Sai da onda, para o lado em que está e um pouco para a frente. */
export function jogar(torrao: Torrao, onda: Object3D, deLado: number, cheia: number): void {
  const sin = Math.sin(onda.rotation.y);
  const cos = Math.cos(onda.rotation.y);
  const lado = Math.sign(deLado) * TORROES.velocidadeParaOLado * Math.random();
  const frente = TORROES.velocidadeParaFrente * (0.5 + Math.random());
  torrao.x = onda.position.x + cos * deLado - sin * TORROES.saiDeEmMetros.frente;
  torrao.z = onda.position.z - sin * deLado - cos * TORROES.saiDeEmMetros.frente;
  torrao.y = onda.position.y + TORROES.saiDeEmMetros.altura;
  torrao.vx = cos * lado - sin * frente;
  torrao.vz = -sin * lado - cos * frente;
  torrao.vy = entre(TORROES.velocidadeParaCima);
  torrao.raio = entre(TORROES.raioEmMetros) * (0.6 + 0.4 * cheia);
  torrao.caido = false;
  torrao.vida = 1;
}

/** `chao` é a altura em que ele para. */
export function cair(torrao: Torrao, chao: number, dtEmSegundos: number): void {
  if (torrao.caido) {
    torrao.vida = Math.max(0, torrao.vida - dtEmSegundos / TORROES.sumirEmSegundos);
    return;
  }
  torrao.vy -= TORROES.gravidade * dtEmSegundos;
  torrao.x += torrao.vx * dtEmSegundos;
  torrao.y += torrao.vy * dtEmSegundos;
  torrao.z += torrao.vz * dtEmSegundos;
  if (torrao.vy > 0 || torrao.y > chao) return;
  // Bateu no chão: gruda, sem quicar.
  torrao.y = chao;
  torrao.caido = true;
}

/** Uma bola amassada: torrão de lama não é redondo. */
function criarForma(): IcosahedronGeometry {
  const forma = new IcosahedronGeometry(1, 1);
  const pontos = forma.getAttribute('position');
  for (let n = 0; n < pontos.count; n++) {
    const [x, y, z] = [pontos.getX(n), pontos.getY(n), pontos.getZ(n)];
    const amassado = 1 + 0.32 * Math.sin(x * 5 + y * 3) * Math.cos(z * 4 + x);
    pontos.setXYZ(n, x * amassado, y * amassado * 0.8, z * amassado);
  }
  forma.computeVertexNormals();
  return forma;
}

function criarMalha(modelos: AcervoDeModelos, leve: boolean, reserva: number): InstancedMesh {
  const material = criarMaterialDaLama(leve, modelos, {
    vertice: VERTICE_DO_TORRAO,
    fragmento: leve ? FRAGMENTO_LEVE_DA_ONDA : FRAGMENTO_DA_ONDA,
    valores: {},
  });
  const malha = new InstancedMesh(criarForma(), material, reserva);
  malha.frustumCulled = false;
  malha.receiveShadow = true;
  malha.visible = false;
  malha.layers.set(DESENHO.semReflexoArea);
  return malha;
}

export function criarTorroes(cena: Scene, modelos: AcervoDeModelos, leve: boolean) {
  const reserva = leve ? TORROES.reservaDoLeve : TORROES.reserva;
  const malha = criarMalha(modelos, leve, reserva);
  cena.add(malha);
  const torroes = Array.from({ length: reserva }, criarTorrao);
  let proximo = 0;
  let vivos = false;

  const soltarUm = (onda: Object3D, deLado: number, cheia: number): void => {
    const torrao = torroes[proximo++ % reserva];
    if (torrao) jogar(torrao, onda, deLado, cheia);
    vivos = true;
  };
  /** No chão fica baixo e largo, e encolhe até sumir. */
  const colocar = (torrao: Torrao, n: number): void => {
    const { raio, vida, caido } = torrao;
    const largo = raio * Math.min(1, vida * 2) * (caido ? TORROES.achatado.largura : 1);
    tamanho.set(largo, raio * vida * (caido ? TORROES.achatado.altura : 0.85), largo);
    giro.setFromAxisAngle(EIXO, caido ? 0 : n + torrao.y * 9);
    malha.setMatrixAt(n, matriz.compose(lugar.set(torrao.x, torrao.y, torrao.z), giro, tamanho));
  };

  return {
    /** A onda se desfez com este tanto, de 0 a 1: quanto maior, mais torrões. */
    soltar(onda: Object3D, larguraEmMetros: number, cheia: number): void {
      const quantos = Math.round(TORROES.minimo + (TORROES.maximo - TORROES.minimo) * cheia);
      for (let n = 0; n < quantos; n++)
        soltarUm(onda, ((n + 0.5) / quantos - 0.5) * larguraEmMetros, cheia);
    },
    /** Um pedaço cai por uma das pontas. */
    derramar(onda: Object3D, larguraEmMetros: number): void {
      soltarUm(onda, (proximo % 2 === 0 ? 0.5 : -0.5) * larguraEmMetros, 0);
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      malha.visible = vivos;
      if (!vivos) return;
      vivos = false;
      for (let n = 0; n < reserva; n++) {
        const torrao = torroes[n];
        if (!torrao) continue;
        const naLama = temLodoEm(estado.lodo, torrao.x, torrao.z);
        const chao = estado.ferramentaDoChao.y + (naLama ? TORROES.alturaNaLamaEmMetros : 0);
        cair(torrao, chao, dtEmSegundos);
        if (torrao.vida > 0) vivos = true;
        colocar(torrao, n);
      }
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
