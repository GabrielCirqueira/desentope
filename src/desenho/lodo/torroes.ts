// Os torrões em que o rolo de lama se desfaz: saem para os lados, caem e somem.
import {
  type Color,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { TORROES } from '#configuracao/lodo/sensacao-de-limpar';

const matriz = new Matrix4();
const lugar = new Vector3();
const tamanho = new Vector3();
const giro = new Quaternion();
const EIXO = new Vector3(0.6, 0.5, 0.62).normalize();

interface Torrao {
  x: number;
  y: number;
  z: number;
  chao: number;
  vx: number;
  vy: number;
  vz: number;
  escala: number;
  vida: number;
}

/** Sai do lugar dele no rolo, para o lado em que está e um pouco para a frente. */
function jogar(torrao: Torrao, centro: Vector3, giroDoRolo: number, deLado: number): void {
  const lado = Math.sign(deLado) * TORROES.velocidadeParaOLado * (0.5 + Math.random());
  const frente = 0.2 + Math.random() * 0.7;
  torrao.x = centro.x + Math.cos(giroDoRolo) * deLado;
  torrao.z = centro.z - Math.sin(giroDoRolo) * deLado;
  torrao.chao = centro.y;
  torrao.y = centro.y + 0.05;
  torrao.vx = Math.cos(giroDoRolo) * lado - Math.sin(giroDoRolo) * frente;
  torrao.vz = -Math.sin(giroDoRolo) * lado - Math.cos(giroDoRolo) * frente;
  torrao.vy = TORROES.velocidadeParaCima * (0.4 + Math.random() * 0.8);
  torrao.escala = TORROES.tamanhoEmMetros * (0.5 + Math.random() * 0.6);
  torrao.vida = TORROES.duracaoEmSegundos;
}

function cair(torrao: Torrao, dtEmSegundos: number): void {
  torrao.vida = Math.max(0, torrao.vida - dtEmSegundos);
  torrao.vy -= TORROES.gravidade * dtEmSegundos;
  torrao.y += torrao.vy * dtEmSegundos;
  if (torrao.y < torrao.chao) {
    // Bateu no chão: gruda, sem quicar.
    torrao.y = torrao.chao;
    torrao.vx = 0;
    torrao.vz = 0;
  }
  torrao.x += torrao.vx * dtEmSegundos;
  torrao.z += torrao.vz * dtEmSegundos;
}

export function criarTorroes(cena: Scene) {
  const material = new MeshLambertMaterial();
  const malha = new InstancedMesh(new IcosahedronGeometry(1, 0), material, TORROES.reserva);
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  const torroes = Array.from(
    { length: TORROES.reserva },
    (): Torrao => ({ x: 0, y: 0, z: 0, chao: 0, vx: 0, vy: 0, vz: 0, escala: 0, vida: 0 }),
  );
  let proximo = 0;
  let vivos = false;

  return {
    pintar(cor: Color): void {
      material.color.copy(cor);
    },
    /** `cheio` é o tamanho do rolo, de 0 a 1: quanto maior, mais torrões. */
    soltar(centro: Vector3, giroDoRolo: number, largura: number, cheio: number): void {
      const quantos = Math.round(
        TORROES.minimo + (TORROES.maximo - TORROES.minimo) * Math.min(1, cheio),
      );
      for (let n = 0; n < quantos; n++) {
        const torrao = torroes[proximo++ % TORROES.reserva];
        if (!torrao) continue;
        jogar(torrao, centro, giroDoRolo, ((n + 0.5) / quantos - 0.5) * largura);
      }
      vivos = true;
    },
    atualizar(dtEmSegundos: number): void {
      malha.visible = vivos;
      if (!vivos) return;
      vivos = false;
      for (const [n, torrao] of torroes.entries()) {
        cair(torrao, dtEmSegundos);
        if (torrao.vida > 0) vivos = true;
        const parte = torrao.vida / TORROES.duracaoEmSegundos;
        const escala = torrao.escala * Math.min(1, parte * 2);
        tamanho.set(escala, escala * 0.7, escala);
        giro.setFromAxisAngle(EIXO, n + torrao.vida * 6);
        malha.setMatrixAt(
          n,
          matriz.compose(lugar.set(torrao.x, torrao.y, torrao.z), giro, tamanho),
        );
      }
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
