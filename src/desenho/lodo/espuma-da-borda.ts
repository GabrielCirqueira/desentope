// A espuma nas bordas da faixa do Escovão, do nível 15 em diante: ela é o quanto a faixa cresceu.
import {
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { DESENHO_DA_FERRAMENTA_DO_CHAO } from '#configuracao/lixo/sensacao-da-puxada';
import { NIVEIS_DO_ESCOVAO } from '#configuracao/lodo/niveis-do-escovao';
import { pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import type { EstadoDoJogo } from '#regras/partida/estado';

const ESPUMA = DESENHO_DA_FERRAMENTA_DO_CHAO.espuma;
const matriz = new Matrix4();
const posicao = new Vector3();
const tamanho = new Vector3();
const emPe = new Quaternion();

/** Um número fixo entre 0 e 1 para cada bolha, sem sorteio a cada quadro. */
const ruido = (indice: number): number => {
  const valor = Math.sin(indice * 127.1) * 43758.5453;
  return valor - Math.floor(valor);
};

export function criarEspumaDaBorda(cena: Scene) {
  const quantidade = ESPUMA.porLado * 2;
  const material = new MeshLambertMaterial({ color: ESPUMA.cor });
  const malha = new InstancedMesh(new IcosahedronGeometry(1, 1), material, quantidade);
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  let tempo = 0;

  return {
    esconder(): void {
      malha.visible = false;
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      const { espalhamento, x, y, z } = estado.ferramentaDoChao;
      malha.visible = espalhamento > 0;
      if (espalhamento <= 0) return;
      tempo += dtEmSegundos;
      const { giro } = estado.jogador;
      const meio = pegarFerramentaDoChao(estado).larguraEmMetros / 2;
      const faixa = NIVEIS_DO_ESCOVAO.espalhamentoEmMetros * espalhamento;
      for (let i = 0; i < quantidade; i++) {
        const lado = i % 2 === 0 ? 1 : -1;
        const deLado = lado * (meio + ruido(i) * faixa);
        const aoLongo = (ruido(i + quantidade) - 0.5) * ESPUMA.comprimentoEmMetros;
        posicao.set(
          x + Math.cos(giro) * deLado + Math.sin(giro) * aoLongo,
          y + ESPUMA.bolhaEmMetros * 0.3,
          z - Math.sin(giro) * deLado + Math.cos(giro) * aoLongo,
        );
        const ferver = 0.65 + 0.35 * Math.sin(tempo * ESPUMA.ferverRadianosPorSegundo + i * 1.9);
        tamanho.setScalar(
          ESPUMA.bolhaEmMetros * ferver * espalhamento * (0.5 + ruido(i + 7) * 0.5),
        );
        malha.setMatrixAt(i, matriz.compose(posicao, emPe, tamanho));
      }
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
