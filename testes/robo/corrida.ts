// O que se conta de uma partida do robô: tempo, dinheiro e novidades.

import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { estaLiberada } from '#regras/ferramentas/comum/posse-e-troca';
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
  /** Quanto cada área pagou, pelo lodo e pelo material (soltos, montes, grandes e ralo). */
  ganhoPorArea: { lodo: number; material: number }[];
  /** Quando cada capítulo da praça ficou pronto, na ordem em que acabaram. */
  capitulosEmSegundos: Record<string, number>;
  /** Dinheiro gasto em consertos e lojas. */
  reaberturaGasta: number;
  /** Dinheiro gasto em melhorias. */
  compraGasta: number;
  /** O maior tempo seguido na mesma atividade (andar não interrompe). */
  maiorSequenciaEmSegundos: number;
  /** Quando o Pegador liberou na barraca. */
  pegadorLiberadoEmSegundos: number | null;
  /** O tempo na Feira e quantas vezes se vendeu lá. */
  feira: { segundos: number; vendas: number };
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
  ganhoPorArea: [],
  capitulosEmSegundos: {},
  reaberturaGasta: 0,
  compraGasta: 0,
  maiorSequenciaEmSegundos: 0,
  pegadorLiberadoEmSegundos: null,
  feira: { segundos: 0, vendas: 0 },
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
  golpes: { feitos: 0, carga: 0 },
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
  /** Trancos e pás já dados, e a carga do último passo: o robô acerta só uma parte deles. */
  golpes: { feitos: number; carga: number };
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

/** Soma dinheiro ganho nesta área, pelo lodo ou pelo material. */
export function anotarGanho(sessao: Sessao, de: 'lodo' | 'material', dinheiro: number): void {
  const { ganhoPorArea } = sessao.corrida;
  const aqui = ganhoPorArea[sessao.area] ?? { lodo: 0, material: 0 };
  aqui[de] += Math.max(0, dinheiro);
  ganhoPorArea[sessao.area] = aqui;
}

/** A liberação do Pegador e as vendas da Feira, para as metas delas. */
function anotarMarcosDoRitmo(sessao: Sessao, atividade: string, segundos: number): void {
  const { corrida, estado, sequencia } = sessao;
  if (estaLiberada(estado, 'grabber'))
    corrida.pegadorLiberadoEmSegundos ??= corrida.totalEmSegundos;
  if (estado.regiao !== 'market') return;
  corrida.feira.segundos += segundos;
  if (atividade === 'sell' && sequencia.nome !== 'sell') corrida.feira.vendas += 1;
}

export function gastar(sessao: Sessao, atividade: string, segundos: number): void {
  const { corrida, sequencia } = sessao;
  corrida.atividadeEmSegundos[atividade] = (corrida.atividadeEmSegundos[atividade] ?? 0) + segundos;
  corrida.totalEmSegundos += segundos;
  anotarMarcosDoRitmo(sessao, atividade, segundos);
  const quantidade = contarNovidades(sessao.estado);
  if (quantidade > corrida.quantidadeDeNovidades)
    corrida.novidadesEmSegundos.push(corrida.totalEmSegundos);
  corrida.quantidadeDeNovidades = quantidade;
  for (const id of sessao.estado.missoes.capitulosPagos)
    corrida.capitulosEmSegundos[id] ??= corrida.totalEmSegundos;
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
