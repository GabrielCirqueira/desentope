// O que é uma missão e o que a partida guarda sobre elas.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

export type TipoDaMissao = 'chapter' | 'repair' | 'shop' | 'gate' | 'plug';

/** Em que pé está. `presa`: depende de outra coisa, que a missão diz qual é. */
export type SituacaoDaMissao = 'pronta' | 'sujo' | 'semDinheiro' | 'presa' | 'feita';

/** O que prende a missão: um portão fechado ou áreas que faltam limpar. */
export type PrisaoDaMissao =
  { tipo: 'gate'; regiao: IdDaRegiao } | { tipo: 'areas'; faltando: number };

/** O que se paga: dinheiro, ou adubo nas mudas do parque. */
export interface PrecoDaMissao {
  valor: number;
  emAdubo: boolean;
}

/** O que uma missão ou um passo de capítulo tem em comum. */
interface Lugar {
  situacao: SituacaoDaMissao;
  preco: PrecoDaMissao | null;
  prisao: PrisaoDaMissao | null;
  x: number;
  z: number;
}

/** Um passo do capítulo. `falta`: por cento da área, só no passo de limpar. */
export interface PassoDoCapitulo extends Lugar {
  tipo: 'clean' | 'drain' | 'repair';
  /** Área, no caso de limpar e do ralo; conserto, no de consertar. */
  indice: number;
  falta: number;
  /** Chave do nome do conserto; vazia nos outros. */
  chaveDoNome: string;
}

export interface Missao extends Lugar {
  /** Gravado na partida: `tipo/região/índice`. */
  id: string;
  tipo: TipoDaMissao;
  regiao: IdDaRegiao;
  indice: number;
  chaveDoNome: string;
  /** Só o capítulo tem passos; nos outros a lista é vazia. */
  passos: readonly PassoDoCapitulo[];
  /** O primeiro passo que falta, ou -1. */
  passoAtual: number;
}

/** Um lugar no chão da região. */
export interface PontoDaMissao {
  x: number;
  z: number;
}

/** `prontos`: o lugar de cada objetivo acabado na lista de passos do capítulo. */
export interface ObjetivosDoCapitulo {
  prontos: number[];
  pago: number;
}

export interface EstadoDasMissoes {
  /** A que a pessoa marcou no caderno. */
  marcada: string | null;
  /** Para onde a seta aponta: o lugar da marcada, ou o portão até ela. Não vai para o arquivo. */
  ponto: PontoDaMissao | null;
  /** Capítulos cujo prêmio já saiu. */
  capitulosPagos: string[];
  /** Capítulos em andamento: os objetivos já prontos e quanto já pagaram. */
  objetivos: Record<string, ObjetivosDoCapitulo>;
  /** Tudo que há para fazer, refeito de tempos em tempos; não vai para o arquivo. */
  lista: readonly Missao[];
  /** O capítulo da área em que a pessoa está. */
  aqui: Missao | null;
  /** Há quanto tempo ela está em outra área. */
  foraEmSegundos: number;
  principal: Missao | null;
  perto: Missao | null;
  /** Quem quer entrar na vaga "perto" e há quanto tempo. */
  candidata: string | null;
  candidataEmSegundos: number;
  /** Falta quanto para refazer a lista. */
  refazerEmSegundos: number;
}

/** Parte do estado do jogo. */
export interface ParteDasMissoes {
  missoes: EstadoDasMissoes;
}

export const criarMissoes = (): EstadoDasMissoes => ({
  marcada: null,
  ponto: null,
  capitulosPagos: [],
  objetivos: {},
  lista: [],
  aqui: null,
  foraEmSegundos: 0,
  principal: null,
  perto: null,
  candidata: null,
  candidataEmSegundos: 0,
  refazerEmSegundos: 0,
});

export const idDaMissao = (tipo: TipoDaMissao, regiao: IdDaRegiao, indice: number): string =>
  `${tipo}/${regiao}/${indice}`;
