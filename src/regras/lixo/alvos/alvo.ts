// O alvo: lixo solto, monte, objeto grande, mancha ou ralo, e as perguntas simples sobre ele.

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import { MONTE, REGRAS_DO_ALVO, type TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import type { EstadoDaArea } from '#regras/lixo/areas/areas';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** As áreas, os alvos e a peça da vez. Parte do estado do jogo. */
export interface ParteDoLixo {
  /** Quantas camadas esta partida tem. */
  quantidadeDeAreas: number;
  indiceDaArea: number;
  pecasRestantes: number;
  /** Dano já feito na peça da vez. */
  dano: number;
  esperaDaPuxadaEmSegundos: number;
  /** As 8 áreas e os alvos da praça.  */
  areas: EstadoDaArea[];
  alvos: Alvo[];
  /** O concreto já nasce livre: partida antiga em que a pessoa tinha mexido nele. */
  travaErguida: boolean;
  /** A praça desta partida nasceu sem objeto grande repetido três vezes. Partida antiga, não. */
  grandeTrocado?: boolean;
}

/** Quanto o objeto grande saiu do lugar, só para se ver: nas regras ele ocupa o de antes. */
export interface ArrastoDoGrande {
  x: number;
  z: number;
  metaX: number;
  metaZ: number;
  /** De 0 a 1: quanto ele já se inclinou. */
  inclinado: number;
  /** De 0 a 1: quanto a corda está esticada agora. */
  forca: number;
}

export interface Alvo {
  /** Posição na lista, que não muda na partida. */
  indice: number;
  tipo: TipoDoAlvo;
  area: number;
  /** Do que é feito: na feira e no parque, 30% dos alvos são do segundo material da área. */
  material: IdDoMaterial;
  /** O modelo sorteado; nulo até o sorteio escolher. */
  model: NomeDoModelo | null;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  /** Boia: a altura segue a água enquanto ela estiver mais alta que o chão. */
  boias: boolean;
  /** Sujeira em pé, colada num enfeite; `rotationY` é para onde ela aponta. */
  emPe: boolean;
  pecasRestantes: number;
  /** Peças do começo. */
  pecas: number;
  /** Dano já feito na peça da vez. A sobra nunca passa para outro alvo. */
  dano: number;
  /** Quanto a mangueira já lavou do monte, de 0 a 1. */
  lavagem: number;
  /** Objeto grande que o gancho já arrastou; não vai para o salvamento. */
  arrasto?: ArrastoDoGrande;
}

export interface Potencia {
  /** Raio de catar: o punhado e a sucção usam. */
  alcanceEmMetros: number;
  strength: number;
  capacidade: number;
  /** As peças saem juntas, neste número (o pegador e o gancho com nível). */
  emUmaVez?: number;
  /** Sai no máximo este tanto de peças. */
  mais?: number;
  /** Vai para a mochila mesmo com o rastelo na mão. */
  direto?: boolean;
  /** Vai direto para a caçamba, vendido, sem passar pela mochila. */
  paraCacamba?: boolean;
}

/** Quanto vale cada peça deste alvo, já com a melhoria de Preço. */
export function dinheiroDaPeca(dados: DadosDaRegiao, alvo: Alvo): number {
  const area = dados.areas[alvo.area];
  if (!area) return 0;
  return area.dinheiroPorPeca * REGRAS_DO_ALVO[alvo.tipo].fatorDoValor;
}

/** O monte no último quarto: as peças ficam no chão e se catam passando por cima. */
export const ehDesabou = (alvo: Alvo): boolean =>
  alvo.tipo === 'pile' &&
  alvo.pecasRestantes > 0 &&
  alvo.pecasRestantes <= alvo.pecas * MONTE.parteDoSolto;
