// As ações de um clique só: vender, comprar, trocar e passar o portão.
import { FINAL } from '#configuracao/final/cena-final';
import { REABERTURA } from '#configuracao/lixo/area-quase-limpa';
import { FESTA } from '#configuracao/moradores/moradores';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { comprarMelhoria } from '#regras/comercio/melhorias';
import { venderTudo } from '#regras/comercio/venda';
import { comprarFerramenta, escolherFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { soltarRastelo } from '#regras/ferramentas/rastelo/rastelo';
import { pularFinal } from '#regras/final/final';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { recusarPedido } from '#regras/pedidos/pedidos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { levarAoPortao } from '#regras/regioes/portoes';
import { entrarRegiao } from '#regras/regioes/regioes';

/** Compra só diante da barraca: melhoria ou ferramenta. */
function comprarNaLoja(estado: EstadoDoJogo, acao: Acao, eventos: EventoDoJogo[]): void {
  if (pegarInteracaoProximoDaqui(estado) !== 'shop') return;
  if (acao.type === 'comprarMelhoria') comprarMelhoria(estado, acao.melhoria, eventos);
  if (acao.type === 'comprarFerramenta') comprarFerramenta(estado, acao.ferramenta, eventos);
}

function atravessarPortao(estado: EstadoDoJogo, regiao: IdDaRegiao, eventos: EventoDoJogo[]): void {
  // A carga do rastelo é da região de agora: entra na mochila antes de passar.
  soltarRastelo(estado, eventos);
  const primeiraVez = regiao !== 'plaza' && estado.lugaresDaRegiao[regiao] === undefined;
  if (entrarRegiao(estado, regiao)) eventos.push({ type: 'entrouNaRegiao', regiao, primeiraVez });
}

/** Todos na fonte da praça, onde quer que a última peça tenha saído. */
function comemorar(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  if (!estado.terminado) return;
  if (estado.regiao !== 'plaza') atravessarPortao(estado, 'plaza', eventos);
  const { x, z } = dadosDe(estado).consertos[FESTA.consertoDaFonte] ?? REABERTURA.fountain;
  const ponto = { x, z: z + FINAL.fundoDaComemoracaoEmMetros, giro: 0, inclinacao: 0 };
  Object.assign(estado.jogador, ponto);
  Object.assign(estado.jogadorAnterior, ponto);
  estado.reabertura.festaEmSegundos = FINAL.comemoracaoEmSegundos;
  eventos.push({ type: 'festaDaCidade', perfeito: estado.cidadePerfeita });
}

/** Os botões das telas que só marcam ou dispensam algo. */
function atenderBotao(estado: EstadoDoJogo, acao: Acao, eventos: EventoDoJogo[]): void {
  if (acao.type === 'abrirColecao') estado.done.collection = true;
  if (acao.type === 'pularFinal') pularFinal(estado, eventos);
  if (acao.type === 'recusarPedido') recusarPedido(estado);
}

/** As ações que põem a pessoa em outro lugar. */
function levarPessoa(estado: EstadoDoJogo, acao: Acao, eventos: EventoDoJogo[]): void {
  if (acao.type === 'entrarNaRegiao') atravessarPortao(estado, acao.regiao, eventos);
  if (acao.type === 'irAoPortao') levarAoPortao(estado, acao.regiao, eventos);
  if (acao.type === 'comemorar') comemorar(estado, eventos);
}

/** As ações de um clique só: vender, comprar, trocar de ferramenta e passar o portão. */
export function rodarComandos(
  estado: EstadoDoJogo,
  acoes: readonly Acao[],
  eventos: EventoDoJogo[],
): void {
  for (const acao of acoes) {
    // Vender só vale diante da coleta.
    if (acao.type === 'vender' && pegarInteracaoProximoDaqui(estado) === 'dumpster') {
      venderTudo(estado, eventos);
    }
    comprarNaLoja(estado, acao, eventos);
    atenderBotao(estado, acao, eventos);
    if (acao.type === 'escolherFerramenta') escolherFerramenta(estado.ferramentas, acao.ferramenta);
    levarPessoa(estado, acao, eventos);
  }
}
