// A linha amarela em volta só do que falta limpar, e as pegadas de barro do pedido.

import {
  CircleGeometry,
  InstancedMesh,
  Matrix4,
  type MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
} from 'three';
import { CONTORNO, PEGADAS, SUJEIRA_FRESCA } from '#configuracao/pedidos/sujeira-fresca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { regrasDoPedido } from '#regras/pedidos/andamento-do-pedido';
import { ehDeLimparLugar, LADO, marcarOQueFalta } from '#regras/pedidos/falta-no-pedido';
import { lugarDaPegada, pegadaLimpa, temPegadas } from '#regras/pedidos/sujeira-fresca';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const MAIOR_NUMERO_DE_LADOS = 420;
/** Os quatro vizinhos: para onde olhar e se o traço corre ao longo de z. */
const VIZINHOS = [
  [1, 0, true],
  [-1, 0, true],
  [0, 1, false],
  [0, -1, false],
] as const;

const provisorio = new Object3D();
const alturaDoChao = (estado: EstadoDoJogo, x: number, z: number): number =>
  dadosDe(estado).terreno.alturaEm(x, z) ?? estado.jogador.y;

function criarLinha(cena: Object3D, tinta: MeshBasicMaterial): InstancedMesh {
  const linha = new InstancedMesh(new PlaneGeometry(1, 1), tinta, MAIOR_NUMERO_DE_LADOS);
  linha.frustumCulled = false;
  linha.visible = false;
  cena.add(linha);
  return linha;
}

/** Põe um traço em cada lado de quadrado sujo que encosta num limpo. */
function tracarLados(linha: InstancedMesh, estado: EstadoDoJogo, sujas: Uint8Array): void {
  const { xDoPonto, zDoPonto } = estado.reabertura.pedido;
  const { alcance, ladoEmMetros: lado, larguraEmMetros, elevacaoEmMetros } = CONTORNO;
  let quantos = 0;
  for (let k = 0; k < sujas.length; k++) {
    if (sujas[k] !== 1) continue;
    const i = k % LADO;
    const j = Math.floor(k / LADO);
    for (const [di, dj, aoLongoDeZ] of VIZINHOS) {
      const dentro = i + di >= 0 && i + di < LADO && j + dj >= 0 && j + dj < LADO;
      if ((dentro && sujas[(j + dj) * LADO + i + di] === 1) || quantos >= MAIOR_NUMERO_DE_LADOS)
        continue;
      const x = xDoPonto + (i - alcance + di / 2) * lado;
      const z = zDoPonto + (j - alcance + dj / 2) * lado;
      provisorio.position.set(x, alturaDoChao(estado, x, z) + elevacaoEmMetros, z);
      provisorio.rotation.set(-Math.PI / 2, 0, aoLongoDeZ ? 0 : Math.PI / 2);
      provisorio.scale.set(larguraEmMetros, lado + larguraEmMetros, 1);
      provisorio.updateMatrix();
      linha.setMatrixAt(quantos, provisorio.matrix);
      quantos += 1;
    }
  }
  linha.count = quantos;
  linha.instanceMatrix.needsUpdate = true;
}

/** Cada pegada são duas manchas: a sola e o salto. */
function criarPegadas(cena: Object3D): InstancedMesh {
  const { cor } = SUJEIRA_FRESCA.desenho;
  const geometria = new CircleGeometry(0.5, 12);
  geometria.applyMatrix4(new Matrix4().makeRotationX(-Math.PI / 2));
  const pegadas = new InstancedMesh(
    geometria,
    new MeshLambertMaterial({ color: cor }),
    PEGADAS.length * 2,
  );
  pegadas.frustumCulled = false;
  pegadas.visible = false;
  cena.add(pegadas);
  return pegadas;
}

function porPegadas(pegadas: InstancedMesh, estado: EstadoDoJogo): void {
  const { comprimentoEmMetros, larguraEmMetros, altura } = SUJEIRA_FRESCA.desenho;
  let quantas = 0;
  for (const [indice, [, , giro]] of PEGADAS.entries()) {
    if (pegadaLimpa(estado, indice)) continue;
    const { x, z } = lugarDaPegada(estado, indice);
    const y = alturaDoChao(estado, x, z) + altura;
    for (const [frente, parte] of [
      [0.2, 0.62],
      [-0.32, 0.34],
    ] as const) {
      const adiante = frente * comprimentoEmMetros;
      provisorio.position.set(x + Math.sin(giro) * adiante, y, z + Math.cos(giro) * adiante);
      provisorio.rotation.set(0, giro, 0);
      provisorio.scale.set(larguraEmMetros, 1, comprimentoEmMetros * parte);
      provisorio.updateMatrix();
      pegadas.setMatrixAt(quantas, provisorio.matrix);
      quantas += 1;
    }
  }
  pegadas.count = quantas;
  pegadas.instanceMatrix.needsUpdate = true;
}

export function criarContornoDoQueFalta(cena: Object3D, tinta: MeshBasicMaterial) {
  const linha = criarLinha(cena, tinta);
  const pegadas = criarPegadas(cena);
  const sujas = new Uint8Array(LADO * LADO);
  let falta = 0;
  return (estado: EstadoDoJogo, segundos: number): void => {
    const { pedido } = estado.reabertura;
    const regras = regrasDoPedido(estado, pedido.regra);
    linha.visible = pedido.etapa !== 'none' && regras !== undefined && ehDeLimparLugar(regras);
    pegadas.visible = linha.visible && temPegadas(estado);
    falta -= segundos;
    if (!linha.visible || !regras || falta > 0) return;
    falta = CONTORNO.refazerEmSegundos;
    marcarOQueFalta(estado, regras.quantia, sujas);
    tracarLados(linha, estado, sujas);
    if (pegadas.visible) porPegadas(pegadas, estado);
  };
}
