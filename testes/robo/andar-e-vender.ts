// O robô anda, troca de ferramenta, segura o botão e vende.

import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import {
  carrinhoDisponivel,
  espacoDoCarrinho,
  estacionarCarrinhoNaPessoa,
  quantidadeDeCarrinhos,
} from '#regras/feira/carga-do-carrinho';
import { ferramentaNecessaria, tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { pegarEspacoLivre, pegarQuantidadeDeMochilas } from '#regras/lixo/mochila/mochila';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ficarNaCacamba } from '../apoio/parar-diante';
import { passo } from '../apoio/passo-vigiado';
import { ehHoraDeSoltar } from '../apoio/soltar-na-faixa';
import { comprar, MIRA_EM_SEGUNDOS } from './comprar';
import { anotarGanho, gastar, type Sessao } from './corrida';

/** Passo do robô: a ferramenta apaga em linha, então não precisa de 60 por segundo. */
const PASSO_EM_SEGUNDOS = 0.1;

const USO: readonly Acao[] = [{ type: 'usar' }];

/** De cada 5 trancos ou pás, quantos o robô solta na faixa clara (60%). */
const ACERTOS = { de: 5, quantos: 3 } as const;

/** Segurar E na caçamba: desiste se a mochila não esvaziar. */
const SEGUNDOS_ATE_DESISTIR_DE_VENDER = 10;

/** Trocar de ferramenta leva um instante (aperta uma tecla e a mão sobe). */
const TROCA_DA_FERRAMENTA_EM_SEGUNDOS = 0.5;

/** O robô é dono de todas as ferramentas (a compra delas ainda não entra na conta). */
function darTodasAsFerramentas(estado: EstadoDoJogo): void {
  for (const ferramenta of IDS_DAS_FERRAMENTAS_DE_GARI) estado.ferramentas.niveis[ferramenta] ??= 1;
}

/** Troca para a ferramenta que tira o alvo, contando o tempo da troca. */
export function equiparPara(sessao: Sessao, alvo: Alvo): void {
  const { estado } = sessao;
  if (!sessao.ordemDaFerramenta) darTodasAsFerramentas(estado);
  if (tiraDaFerramenta(estado.ferramentas.segurado, alvo)) return;
  passo(
    estado,
    [{ type: 'escolherFerramenta', ferramenta: ferramentaNecessaria(alvo, estado.ferramentas) }],
    0,
  );
  passoAnotado(sessao, [], TROCA_DA_FERRAMENTA_EM_SEGUNDOS);
  gastar(sessao, 'swap', TROCA_DA_FERRAMENTA_EM_SEGUNDOS);
}

/** Pega o Escovão (limpar lodo e catar solto passando), contando a troca. */
export function equiparEscovao(sessao: Sessao): void {
  const { estado } = sessao;
  if (!sessao.ordemDaFerramenta) darTodasAsFerramentas(estado);
  if (estado.ferramentas.segurado === 'scrubber') return;
  passo(estado, [{ type: 'escolherFerramenta', ferramenta: 'scrubber' }], 0);
  passoAnotado(sessao, [], TROCA_DA_FERRAMENTA_EM_SEGUNDOS);
  gastar(sessao, 'swap', TROCA_DA_FERRAMENTA_EM_SEGUNDOS);
}

/** O botão neste passo: segurando, ou solto para o tranco e a pá saírem na faixa clara. */
function apertar({ estado, golpes }: Sessao): readonly Acao[] {
  const { segurado } = estado.ferramentas;
  if (segurado === 'sledgehammer') return ehHoraDeSoltar(estado) ? [] : USO;
  if (segurado !== 'hook' && segurado !== 'shovel') return USO;
  const carga = segurado === 'hook' ? estado.hook.carga : estado.gesto.cargaDaPa;
  if (carga < golpes.carga) golpes.feitos += 1;
  golpes.carga = carga;
  const acerta = golpes.feitos % ACERTOS.de < ACERTOS.quantos;
  return acerta && ehHoraDeSoltar(estado) ? [] : USO;
}

/** Um passo que anota as áreas que acabaram nele: elas também acabam enquanto se anda ou vende. */
function passoAnotado({ estado, corrida }: Sessao, acoes: readonly Acao[], dt: number): void {
  for (const evento of passo(estado, acoes, dt)) {
    if (evento.type === 'areaLimpa') corrida.fimDaAreaEmSegundos.push(corrida.totalEmSegundos);
  }
}

/** Um passo segurando o botão, com o tempo contado. */
export function segurar(sessao: Sessao, atividade: string): void {
  const { estado, corrida } = sessao;
  const antes = estado.dinheiro;
  passoAnotado(sessao, apertar(sessao), PASSO_EM_SEGUNDOS);
  // Segurando a ferramenta de chão: limpar só conta quando sai lodo.
  const limpando = atividade === 'clean';
  const saida = estado.ferramentaDoChao.tirado > 0;
  if (limpando && saida) corrida.dinheiroDoLodo += Math.max(0, estado.dinheiro - antes);
  anotarGanho(sessao, limpando ? 'lodo' : 'material', estado.dinheiro - antes);
  gastar(sessao, limpando && !saida ? 'pass' : atividade, PASSO_EM_SEGUNDOS);
  comprar(sessao);
}

export function andar(sessao: Sessao, x: number, z: number): void {
  const { estado } = sessao;
  const metros = Math.hypot(x - estado.jogador.x, z - estado.jogador.z);
  const segundos =
    metros / pegarNumeros(estado.niveis).corridaEmMetrosPorSegundo + MIRA_EM_SEGUNDOS;
  passoAnotado(sessao, [], segundos);
  gastar(sessao, 'walk', segundos);
  // Quem tem o carrinho o empurra junto: ele fica ao lado de onde a pessoa trabalha.
  if (sessao.carrinho && carrinhoDisponivel(estado)) estacionarCarrinhoNaPessoa(estado);
}

export const ehCheio = (estado: EstadoDoJogo): boolean =>
  pegarEspacoLivre(estado, pegarNumeros(estado.niveis).capacidade) === 0 &&
  (!carrinhoDisponivel(estado) || espacoDoCarrinho(estado) === 0);

/** Vai à caçamba, vende e volta. */
export function vender(sessao: Sessao): void {
  const { estado } = sessao;
  if (pegarQuantidadeDeMochilas(estado) + quantidadeDeCarrinhos(estado) === 0) return;
  const { x, z } = estado.jogador;
  const { corridaEmMetrosPorSegundo } = pegarNumeros(estado.niveis);
  ficarNaCacamba(estado);
  const metros = 2 * Math.hypot(x - estado.jogador.x, z - estado.jogador.z);
  const andando = metros / corridaEmMetrosPorSegundo + MIRA_EM_SEGUNDOS;
  passoAnotado(sessao, [], andando);
  const antes = estado.dinheiro;
  // Segura E até a mochila esvaziar.
  let venda = 0;
  while (
    pegarQuantidadeDeMochilas(estado) + quantidadeDeCarrinhos(estado) > 0 &&
    venda < SEGUNDOS_ATE_DESISTIR_DE_VENDER
  ) {
    passoAnotado(sessao, [{ type: 'segurarE' }], PASSO_EM_SEGUNDOS);
    venda += PASSO_EM_SEGUNDOS;
  }
  passoAnotado(sessao, [], PASSO_EM_SEGUNDOS);
  anotarGanho(sessao, 'material', estado.dinheiro - antes);
  gastar(sessao, 'sell', andando + venda);
  Object.assign(estado.jogador, { x, z });
  comprar(sessao);
}
