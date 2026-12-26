// O que se conta de uma partida do robô: tempo, dinheiro e novidades.

import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { Strategy } from './estrategias';

export interface Corrida {
  totalEmSegundos: number;
  /** Momento em que cada área acabou. */
  fimDaAreaEmSegundos: number[];
  compraEmSegundos: number[];
  /** Quando apareceu algo novo: compra, área, região, conserto, loja ou pedido. */
  novidadesEmSegundos: number[];
  /** Quantas dessas coisas já tinham acontecido na última olhada. */
  quantidadeDeNovidades: number;
  /** Quando a pessoa pagou por algo: melhoria, ferramenta, conserto, loja ou portão. */
  pagoEmSegundos: number[];
  quantidadeDePagos: number;
  /** Segundos em cada atividade: `clean` (tirando lodo), `pass` (no limpo), `pile`, `big`, `drain`,
   * `sell`, `walk`, `finale`. */
  atividadeEmSegundos: Record<string, number>;
  /** O mesmo, área por área. */
  areaEmSegundos: Record<string, number>[];
  /** Quanto do dinheiro veio do lodo. */
  dinheiroDoLodo: number;
  /** Dinheiro gasto em consertos e lojas. */
  reaberturaGasta: number;
  /** Dinheiro gasto em melhorias. */
  compraGasta: number;
  /** O maior tempo seguido na mesma atividade (andar não interrompe). */
  maiorSequenciaEmSegundos: number;
  estado: EstadoDoJogo;
}

/** Uma corrida zerada, para contar o que acontece com este estado. */
export const criarCorrida = (estado: EstadoDoJogo): Corrida => ({
  totalEmSegundos: 0,
  fimDaAreaEmSegundos: [],
  compraEmSegundos: [],
  novidadesEmSegundos: [],
  quantidadeDeNovidades: 0,
  pagoEmSegundos: [],
  quantidadeDePagos: 0,
  atividadeEmSegundos: {},
  areaEmSegundos: [],
  dinheiroDoLodo: 0,
  reaberturaGasta: 0,
  compraGasta: 0,
  maiorSequenciaEmSegundos: 0,
  estado,
});

export const criarSessao = (
  corrida: Corrida,
  escolher: Strategy,
  jeito: Pick<Sessao, 'reabre' | 'carrinho' | 'ordemDaFerramenta'>,
): Sessao => ({
  estado: corrida.estado,
  corrida,
  escolher,
  sequencia: { nome: '', segundos: 0 },
  area: 0,
  reaberturaGasta: { valor: 0 },
  ...jeito,
});

export interface Sessao {
  estado: EstadoDoJogo;
  corrida: Corrida;
  escolher: Strategy;
  sequencia: { nome: string; segundos: number };
  /** A área em que o robô está. */
  area: number;
  /** Se o robô conserta, reabre e atende (o jeito "faz tudo"). */
  reabre: boolean;
  reaberturaGasta: { valor: number };
  /** Se o robô empurra o carrinho (só na feira). */
  carrinho: boolean;
  /** Compra as ferramentas nesta ordem; sem isto, já começa com todas. */
  ordemDaFerramenta?: readonly IdDaFerramentaDeGari[] | undefined;
}

const soma = (valores: (number | undefined)[]) =>
  valores.reduce<number>((total, valor) => total + (valor ?? 0), 0);

/** Quantas coisas a pessoa já pagou: só cresce. */
const contarPago = ({ niveis, ferramentas, regioesAbertas, reabertura }: EstadoDoJogo): number =>
  soma(Object.values(niveis)) +
  soma(Object.values(ferramentas.niveis)) +
  regioesAbertas.length +
  reabertura.consertado.filter(Boolean).length +
  reabertura.shopOpen.filter(Boolean).length;

/** Tudo que a pessoa já ganhou de novo, somado: só cresce. */
function contarNovidades(estado: EstadoDoJogo): number {
  const { reabertura, progressoDaRegiao } = estado;
  return (
    contarPago(estado) +
    soma(Object.values(progressoDaRegiao)) +
    estado.areas.filter((area) => area.done).length +
    reabertura.pedidosProntos
  );
}

export function gastar(sessao: Sessao, atividade: string, segundos: number): void {
  const { corrida, sequencia } = sessao;
  corrida.atividadeEmSegundos[atividade] = (corrida.atividadeEmSegundos[atividade] ?? 0) + segundos;
  corrida.totalEmSegundos += segundos;
  const quantidade = contarNovidades(sessao.estado);
  if (quantidade > corrida.quantidadeDeNovidades)
    corrida.novidadesEmSegundos.push(corrida.totalEmSegundos);
  corrida.quantidadeDeNovidades = quantidade;
  const pago = contarPago(sessao.estado);
  if (pago > corrida.quantidadeDePagos) corrida.pagoEmSegundos.push(corrida.totalEmSegundos);
  corrida.quantidadeDePagos = pago;
  const aqui = corrida.areaEmSegundos[sessao.area] ?? {};
  aqui[atividade] = (aqui[atividade] ?? 0) + segundos;
  corrida.areaEmSegundos[sessao.area] = aqui;
  if (atividade === 'walk') return;
  if (sequencia.nome !== atividade) Object.assign(sequencia, { nome: atividade, segundos: 0 });
  sequencia.segundos += segundos;
  corrida.maiorSequenciaEmSegundos = Math.max(corrida.maiorSequenciaEmSegundos, sequencia.segundos);
}

const maiorVao = (tempos: number[]): number => {
  const momentos = [0, ...tempos];
  return Math.max(0, ...momentos.slice(1).map((tempo, indice) => tempo - (momentos[indice] ?? 0)));
};

/** A maior espera entre duas compras. */
export const pegarMaiorEspera = (corrida: Corrida): number => maiorVao(corrida.pagoEmSegundos);

/** O maior tempo sem nada novo. */
export const pegarMaiorPausa = (corrida: Corrida): number => maiorVao(corrida.novidadesEmSegundos);
