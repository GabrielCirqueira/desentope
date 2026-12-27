// A onda de lama presa à borracha do Escovão: cresce com o que sai e se desfaz em torrões. Só efeito.
import { DoubleSide, Mesh, type Object3D, PlaneGeometry, type Scene } from 'three';
import { ROLO_DE_LODO as ROLO, TORROES } from '#configuracao/lodo/sensacao-de-limpar';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarMaterialDaLama } from '#desenho/lodo/lama/material-da-lama';
import {
  FRAGMENTO_DA_ONDA,
  FRAGMENTO_LEVE_DA_ONDA,
  VERTICE_DA_ONDA,
} from '#desenho/lodo/onda/sombreador-da-onda';
import { criarTorroes } from '#desenho/lodo/torroes';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** De ponta a ponta, no ponto em que os caroços mais alargam. */
export const larguraMaximaDaOnda = (larguraDaBorracha: number): number =>
  larguraDaBorracha * (ROLO.parteDaLargura + ROLO.variacaoDaLargura);

/** A borracha como aparece na tela agora. */
export interface Borracha {
  cabeca: Object3D;
  larguraEmMetros: number;
  /** Com uma aba dobrada, o meio dela sai do meio da cabeça. */
  desvioEmMetros: number;
  /** Do meio da cabeça até a frente dela. */
  frenteEmMetros: number;
}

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

function criarMalha(modelos: AcervoDeModelos, leve: boolean) {
  const valores = { uCheia: { value: 0 }, uGirado: { value: 0 }, uLargura: { value: 1 } };
  const material = criarMaterialDaLama(leve, modelos, {
    vertice: VERTICE_DA_ONDA,
    fragmento: leve ? FRAGMENTO_LEVE_DA_ONDA : FRAGMENTO_DA_ONDA,
    valores,
  });
  material.side = DoubleSide;
  const partes = leve ? 0.5 : 1;
  const malha = new Mesh(
    new PlaneGeometry(1, 1, ROLO.partesNaLargura * partes, ROLO.partesEmVolta * partes),
    material,
  );
  malha.frustumCulled = false;
  malha.receiveShadow = true;
  malha.visible = false;
  malha.layers.set(DESENHO.semReflexoArea);
  return { malha, valores };
}

export function criarRoloDeLodo(cena: Scene, modelos: AcervoDeModelos, leve: boolean) {
  const { malha, valores } = criarMalha(modelos, leve);
  cena.add(malha);
  const torroes = criarTorroes(cena, modelos, leve);
  const passo = criarMedidorDoPasso();
  let desfeitas = 0;
  let transbordou = 0;

  /** A onda cheia deixa cair lama pelas duas pontas. */
  const transbordar = (estado: EstadoDoJogo, dtEmSegundos: number): void => {
    const { onda, tirado } = estado.ferramentaDoChao;
    if (onda.cheia < 1 || tirado <= 0) return;
    transbordou += dtEmSegundos * TORROES.transbordaPorSegundo;
    while (transbordou >= 1) {
      transbordou -= 1;
      torroes.derramar(malha, larguraMaximaDaOnda(valores.uLargura.value));
    }
  };

  const soltar = ({ ferramentaDoChao: { onda } }: EstadoDoJogo): void => {
    if (onda.desfeitas > desfeitas)
      torroes.soltar(malha, larguraMaximaDaOnda(valores.uLargura.value), onda.tamanhoDesfeito);
    desfeitas = onda.desfeitas;
  };

  return {
    /** `borracha` é nula quando o Escovão não está na mão. */
    atualizar(estado: EstadoDoJogo, borracha: Borracha | null, dtEmSegundos: number): void {
      const { ferramentaDoChao } = estado;
      soltar(estado);
      torroes.atualizar(estado, dtEmSegundos);
      valores.uGirado.value =
        (valores.uGirado.value + passo(ferramentaDoChao) * ROLO.giroPorMetro) % (Math.PI * 400);
      // Estreita, ela não junta um morro mais alto que largo.
      const cabe = borracha ? borracha.larguraEmMetros / ROLO.larguraParaEncherEmMetros : 1;
      const falta = Math.min(cabe, ferramentaDoChao.onda.cheia) - valores.uCheia.value;
      valores.uCheia.value += falta * Math.min(1, ROLO.mudancaPorSegundo * dtEmSegundos);
      malha.visible = borracha !== null && valores.uCheia.value > 0.01;
      if (!borracha) return;
      const { cabeca, desvioEmMetros, frenteEmMetros, larguraEmMetros } = borracha;
      const adiante = frenteEmMetros - ROLO.dentroDaBorrachaEmMetros;
      const giro = cabeca.rotation.y;
      valores.uLargura.value = larguraEmMetros;
      malha.rotation.y = giro;
      malha.position.set(
        cabeca.position.x - Math.sin(giro) * adiante + Math.cos(giro) * desvioEmMetros,
        ferramentaDoChao.y - ROLO.dentroDoChaoEmMetros,
        cabeca.position.z - Math.cos(giro) * adiante - Math.sin(giro) * desvioEmMetros,
      );
      transbordar(estado, dtEmSegundos);
    },
  };
}
