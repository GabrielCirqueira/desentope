// O cordão de lama na frente do Escovão: cresce com o que sai e se desfaz em torrões. Só efeito.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Mesh,
  MeshLambertMaterial,
  type Scene,
} from 'three';
import { ROLO_DE_LODO as ROLO } from '#configuracao/lodo/sensacao-de-limpar';
import { UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { criarTorroes } from '#desenho/lodo/torroes';
import { criarRolo } from '#regras/lodo/encher-o-rolo';
import type { EstadoDoJogo } from '#regras/partida/estado';

const COLUNAS = ROLO.partesNaLargura + 1;
const VOLTAS = ROLO.partesEmVolta + 1;

/** A malha do cordão: uma folha dobrada em meia-lua, da largura da cabeça. */
function criarMalha(): Mesh<BufferGeometry, MeshLambertMaterial> {
  const geometria = new BufferGeometry();
  const pontos = new BufferAttribute(new Float32Array(COLUNAS * VOLTAS * 3), 3);
  geometria.setAttribute('position', pontos);
  const faces: number[] = [];
  for (let c = 0; c < ROLO.partesNaLargura; c++) {
    for (let v = 0; v < ROLO.partesEmVolta; v++) {
      const a = c * VOLTAS + v;
      faces.push(a, a + 1, a + VOLTAS, a + 1, a + VOLTAS + 1, a + VOLTAS);
    }
  }
  geometria.setIndex(faces);
  const malha = new Mesh(geometria, new MeshLambertMaterial({ side: DoubleSide }));
  malha.frustumCulled = false;
  malha.visible = false;
  return malha;
}

/** Caroços que rolam: a mesma conta sempre, sem sorteio. */
const caroco = (coluna: number, volta: number, girado: number): number =>
  Math.sin(coluna * 1.7 + girado) * Math.sin(volta * 1.3 - girado * 0.8 + coluna * 0.6) +
  0.5 * Math.sin(coluna * 3.1 - volta * 2.3 + girado * 1.7);

function deformar(malha: Mesh, largura: number, altura: number, girado: number): void {
  const pontos = malha.geometry.getAttribute('position') as BufferAttribute;
  for (let c = 0; c < COLUNAS; c++) {
    const t = c / ROLO.partesNaLargura;
    // As pontas afinam: o cordão não termina num corte reto.
    const ponta = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t)))) ** 0.25;
    const dobra = ROLO.dobraDasPontasEmMetros * Math.abs(2 * t - 1) ** 5;
    for (let v = 0; v < VOLTAS; v++) {
      const angulo = (v / ROLO.partesEmVolta) * Math.PI;
      const raio = altura * (0.35 + 0.65 * ponta) * (1 + ROLO.carocos * caroco(c, v, girado));
      pontos.setXYZ(
        c * VOLTAS + v,
        (t - 0.5) * largura,
        Math.sin(angulo) * raio,
        dobra - Math.cos(angulo) * raio * ROLO.profundidadePorAltura * 0.5,
      );
    }
  }
  pontos.needsUpdate = true;
  malha.geometry.computeVertexNormals();
}

const alturaDoRolo = (cheio: number): number =>
  ROLO.alturaMinimaEmMetros +
  (ROLO.alturaMaximaEmMetros - ROLO.alturaMinimaEmMetros) * Math.sqrt(Math.min(1, cheio));

/** Quanto a cabeça andou desde o quadro anterior. */
function criarMedidorDoPasso() {
  let x = 0;
  let z = 0;
  return (cabeca: { x: number; z: number }): number => {
    const andou = Math.min(1, Math.hypot(cabeca.x - x, cabeca.z - z));
    x = cabeca.x;
    z = cabeca.z;
    return andou;
  };
}

export function criarRoloDeLodo(cena: Scene) {
  const malha = criarMalha();
  cena.add(malha);
  const torroes = criarTorroes(cena);
  const encher = criarRolo();
  const cor = new Color();
  let girado = 0;
  const passo = criarMedidorDoPasso();

  const pintar = (): void => {
    const { x, y, z } = UNIFORMES_DO_LODO.uSludgeTint.value;
    cor.setRGB(ROLO.cor[0] * x, ROLO.cor[1] * y, ROLO.cor[2] * z);
    malha.material.color.copy(cor);
    torroes.pintar(cor);
  };

  return {
    /** `frenteEmMetros` é a distância do meio da cabeça até a borda da frente. */
    atualizar(
      estado: EstadoDoJogo,
      larguraEmMetros: number,
      frenteEmMetros: number,
      dtEmSegundos: number,
    ): void {
      const { ferramentaDoChao: cabeca, jogador } = estado;
      const { cheio, soltou } = encher(estado, larguraEmMetros, dtEmSegundos);
      girado += passo(cabeca) * ROLO.giroPorMetro;
      torroes.atualizar(dtEmSegundos);
      if (soltou > 0) torroes.soltar(malha.position, malha.rotation.y, larguraEmMetros, soltou);
      malha.visible = cabeca.limpando && cheio > 0;
      if (!malha.visible) return;
      pintar();
      const altura = alturaDoRolo(cheio);
      const adiante =
        frenteEmMetros + ROLO.folgaEmMetros + (altura * ROLO.profundidadePorAltura) / 2;
      malha.position.set(
        cabeca.x - Math.sin(jogador.giro) * adiante,
        cabeca.y,
        cabeca.z - Math.cos(jogador.giro) * adiante,
      );
      malha.rotation.y = jogador.giro;
      deformar(malha, larguraEmMetros * ROLO.larguraPelaCabeca, altura, girado);
    },
  };
}
