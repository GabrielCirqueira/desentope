// O jogador automático: passa a ferramenta em faixas, puxa o que se puxa, vende quando enche e
// compra pelo E. Tudo pelo `step` de verdade; só o caminhar é um salto, com o tempo contado.

import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { estacionarCarrinhoNaPessoa } from '#regras/feira/carga-do-carrinho';
import { assentarCidade } from '#regras/final/final';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { abrirRegiao, etapaDoPortao } from '#regras/regioes/portoes';
import { entrarRegiao } from '#regras/regioes/regioes';
import { ficarNoTampao } from '../apoio/parar-diante';
import { segurar } from './andar-e-vender';
import { reviverTudo, tentarTudoDeNovo } from './atender/reabertura';
import { type Corrida, criarCorrida, criarSessao, gastar, type Sessao } from './corrida';
import type { Strategy } from './estrategias';
import { jogarArea, LIMITE_EM_SEGUNDOS } from './limpar-area';
import { limparEmVoltaConsertos } from './limpar-perto-dos-consertos';
import { ordemDaArea, type Rota } from './rotas';

/** Avisa quem quer guardar a partida no caminho: quantas áreas prontas, ou a região que abriu. */
export type Vigiar = (momento: string, estado: EstadoDoJogo) => void;

/**
 * A área da vez. A que espera ferramenta fica para a volta seguinte; quem segue o cartão volta a
 * ela assim que compra outra ferramenta.
 */
function proximaArea(
  { estado, reabre }: Sessao,
  ordem: readonly number[],
  tentadas: Map<number, number>,
): number | undefined {
  const faltam = ordem.filter((area) => !estado.areas[area]?.done);
  const posse = reabre ? Object.keys(estado.ferramentas.niveis).length : 0;
  let area = faltam.find((item) => tentadas.get(item) !== posse);
  if (area === undefined) {
    tentadas.clear();
    area = faltam[0];
  }
  if (area !== undefined) tentadas.set(area, posse);
  return area;
}

export function jogarPraca(
  escolher: Strategy,
  semente = 1,
  rota: Rota = 'easy',
  reabre = false,
  /** Deixa a partida começar já avançada, para medir um ponto dela. */
  preparar?: (estado: EstadoDoJogo) => void,
  ordemDaFerramenta?: readonly IdDaFerramentaDeGari[],
  vigia?: Vigiar,
): Corrida {
  const estado = criarEstadoInicial(semente);
  preparar?.(estado);
  const corrida = criarCorrida(estado);
  const sessao = criarSessao(corrida, escolher, {
    reabre,
    carrinho: false,
    ordemDaFerramenta,
  });
  const ordem = ordemDaArea(rota, semente);
  const tentadas = new Map<number, number>();
  while (corrida.totalEmSegundos < LIMITE_EM_SEGUNDOS) {
    const area = proximaArea(sessao, ordem, tentadas);
    if (area === undefined) break;
    jogarArea(sessao, area);
    // O capítulo só fecha com o conserto da área: limpa em volta e paga.
    if (reabre && estado.areas[area]?.done) limparEmVoltaConsertos(sessao, area);
    vigia?.(`praça ${estado.areas.filter((item) => item.done).length}`, estado);
  }
  while (estado.finale.etapa !== 'done' && corrida.totalEmSegundos < LIMITE_EM_SEGUNDOS) {
    ficarNoTampao(estado);
    segurar(sessao, 'finale');
  }
  corrida.reaberturaGasta = sessao.reaberturaGasta.valor;
  return corrida;
}

/**
 * A feira sozinha: a praça já está limpa e a feira aberta, e o robô limpa as 6 áreas
 * dela, vendendo nas caçambas dela. Serve para ver que a região se limpa inteira.
 */
export function jogarFeira(
  escolher: Strategy,
  semente = 1,
  comCarrinho = true,
  regiao: 'market' | 'park' = 'market',
  preparar?: (estado: EstadoDoJogo) => void,
): Corrida {
  const estado = criarEstadoInicial(semente);
  for (const area of estado.areas) area.done = true;
  estado.regioesAbertas = ['market', 'park'];
  estado.progressoDaRegiao.market = 6;
  estado.dinheiro = 6000;
  entrarRegiao(estado, regiao);
  preparar?.(estado);
  const corrida = criarCorrida(estado);
  const sessao = criarSessao(corrida, escolher, {
    reabre: false,
    carrinho: comCarrinho,
  });
  estacionarCarrinhoNaPessoa(estado);
  for (const area of estado.areas.keys()) jogarArea(sessao, area);
  return corrida;
}

/**
 * A cidade inteira: a praça, depois a feira e o parque na mesma partida, com o mesmo
 * dinheiro e as mesmas melhorias. Devolve também em que momento cada região abriu e fechou.
 */
export function jogarCidade(
  escolher: Strategy,
  semente = 1,
  reabre = false,
  ordemDaFerramenta?: readonly IdDaFerramentaDeGari[],
  vigia?: Vigiar,
): Corrida & { marcas: string[] } {
  const corrida = jogarPraca(
    escolher,
    semente,
    'easy',
    reabre,
    undefined,
    ordemDaFerramenta,
    vigia,
  );
  const { estado } = corrida;
  const marcas = [`praça ${Math.round(corrida.totalEmSegundos)}`];
  const sessao = criarSessao(corrida, escolher, {
    reabre,
    carrinho: true,
    ordemDaFerramenta,
  });
  for (const id of ['market', 'park'] as const) {
    entrarRegiao(estado, 'plaza');
    if (!abrirRegiao(estado, id, [])) {
      marcas.push(`${id} não abriu: ${etapaDoPortao(estado, id)}, $${Math.round(estado.dinheiro)}`);
      break;
    }
    marcas.push(`${id} abriu ${Math.round(corrida.totalEmSegundos)}`);
    entrarRegiao(estado, id);
    estacionarCarrinhoNaPessoa(estado);
    vigia?.(`${id} aberta`, estado);
    for (const area of estado.areas.keys()) jogarArea(sessao, area);
    if (reabre) limparEmVoltaConsertos(sessao);
    if (reabre)
      reviverTudo({
        estado,
        gastar: (que, segundos) => gastar(sessao, que, segundos),
        reaberturaGasta: sessao.reaberturaGasta,
      });
    marcas.push(`${id} limpa ${Math.round(corrida.totalEmSegundos)}`);
  }
  if (reabre) terminarReabertura(sessao);
  entrarRegiao(estado, 'plaza');
  assentarCidade(estado, []);
  marcas.push(`encerrou ${estado.terminado}`);
  return { ...corrida, marcas };
}

/** A última volta: o que ficou para trás em cada região, com o dinheiro que a partida juntou. */
function terminarReabertura(sessao: Sessao): void {
  const { estado } = sessao;
  for (const id of ['plaza', 'market', 'park'] as const) {
    entrarRegiao(estado, id);
    if (estado.regiao !== id) continue;
    tentarTudoDeNovo();
    limparEmVoltaConsertos(sessao);
    reviverTudo({
      estado,
      gastar: (que, segundos) => gastar(sessao, que, segundos),
      reaberturaGasta: sessao.reaberturaGasta,
    });
  }
}
