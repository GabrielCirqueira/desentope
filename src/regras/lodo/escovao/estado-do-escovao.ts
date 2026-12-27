// O que o Escovão guarda entre um passo e outro.
import { criarOnda, type Onda } from '#regras/lodo/encher-o-rolo';
import { criarRastroRecente, type RastroRecente } from '#regras/lodo/escorrer-fiapo';
import type { Lodo } from '#regras/lodo/grade-do-lodo';

/** O lodo do chão e a ferramenta que o limpa. Parte do estado do jogo. */
export interface ParteDoLodo {
  /** O lodo que cobre a praça. */
  lodo: Lodo;
  /** A ferramenta de chão. */
  ferramentaDoChao: EstadoDaFerramentaDoChao;
}

export interface EstadoDaFerramentaDoChao {
  /** Na mão: some quando a mira está num monte, objeto grande ou ralo. */
  equipado: boolean;
  /** Apagando neste passo. */
  limpando: boolean;
  /** Empurrando um rolo de lixo, com a mochila cheia. */
  empurrando: boolean;
  /** Onde a cabeça está. */
  x: number;
  y: number;
  z: number;
  /** Quanto a lâmina virou em relação ao olhar: ela fica de frente para onde se anda. */
  viradaEmRadianos: number;
  /** Por onde passou nos últimos segundos: ali o fiapo que sobrou escorre. */
  rastro: RastroRecente;
  /** A lama que ela empurra. */
  onda: Onda;
  /** Nível 15: o quanto a faixa já cresceu para os lados, de 0 a 1. */
  espalhamento: number;
  /** Quanto saiu neste passo, em unidades da grade. */
  tirado: number;
  esfregadaEmSegundos: number;
  /** "Sem parar": multiplicador do dinheiro do lodo e há quanto tempo limpa sem pausa. */
  sequencia: number;
  sequenciaEmSegundos: number;
  paradoEmSegundos: number;
  /** Centavos que ainda não viraram dinheiro inteiro. */
  restoDoDinheiro: number;
  /** O que o lodo pagou desde a última pausa: é o "+$" ao lado da mira. */
  ganhoSeguido: number;
  /** A nota do último bloco fechado e há quanto tempo foi. */
  notaDoBloco: number;
  desdeOBlocoEmSegundos: number;
}

export function criarFerramentaDoChao(): EstadoDaFerramentaDoChao {
  return {
    equipado: false,
    limpando: false,
    empurrando: false,
    x: 0,
    y: 0,
    z: 0,
    viradaEmRadianos: 0,
    rastro: criarRastroRecente(),
    onda: criarOnda(),
    espalhamento: 0,
    tirado: 0,
    esfregadaEmSegundos: 0,
    sequencia: 1,
    sequenciaEmSegundos: 0,
    paradoEmSegundos: 0,
    restoDoDinheiro: 0,
    ganhoSeguido: 0,
    notaDoBloco: 0,
    desdeOBlocoEmSegundos: 0,
  };
}
