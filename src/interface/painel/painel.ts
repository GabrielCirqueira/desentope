// O painel do jogo: junta mira, bolso, progresso e avisos.

import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import type { CodigoDaConquista } from '#configuracao/conquistas/conquistas';
import { criarAchados } from '#interface/painel/avisos/achados';
import { type Cortina, criarCortina } from '#interface/painel/avisos/cortina';
import { criarDicas } from '#interface/painel/avisos/dicas';
import { criarMarco } from '#interface/painel/avisos/faixas';
import { criarPainelDaReabertura } from '#interface/painel/avisos/reabertura';
import { criarBarraDeFerramentas } from '#interface/painel/bolso/barra-de-ferramentas';
import { criarBolso } from '#interface/painel/bolso/bolso';
import { criarMochila } from '#interface/painel/bolso/mochila';
import { criarAvisoDaVenda } from '#interface/painel/bolso/total-da-venda';
import { criarMedidorDaPa } from '#interface/painel/mira/barrinha-da-pa';
import { criarGanhoDoChao } from '#interface/painel/mira/ganho-do-chao';
import { criarMira } from '#interface/painel/mira/mira';
import { criarRotuloDoAlvo } from '#interface/painel/mira/nome-do-alvo';
import { criarAvisoDaRecusa } from '#interface/painel/mira/recusa';
import { criarSetaDaBussola } from '#interface/painel/mira/seta-da-cacamba';
import { criarCartaoDasMissoes } from '#interface/painel/missoes/cartao-das-missoes';
import { criarSetaDoPedido } from '#interface/painel/pedidos/seta-do-pedido';
import { criarBarraDaArea } from '#interface/painel/progresso/barra-da-area';
import { criarContador } from '#interface/painel/progresso/contador';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { podePularFinal } from '#regras/final/final';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

export interface Painel {
  /** A cortina da troca de região. */
  cortina: Cortina;
  atualizar(estado: EstadoDoJogo): void;
  definirVisivel(visivel: boolean): void;
  /** O que as peças mostram por um tempo: venda, raro achado, área limpa. */
  reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void;
  conquista(codigo: CodigoDaConquista, pronto: number): void;
  avisarLento(): void;
  definirDicasLigadas(ligado: boolean): void;
  /** Sem dinheiro para a melhoria pedida. */
  negar(melhoria: IdDaMelhoria): void;
  definirCartoesAbertos(aberto: boolean): void;
  /** Quanto o contador já subiu no voo do começo, de 0 a 1. */
  definirSubida(fracao: number): void;
}

/** As peças da tela, na ordem em que ficam uma sobre a outra. */
function montarPartes(raiz: HTMLElement) {
  const contador = criarContador(raiz);
  const bolso = criarBolso(raiz);
  const barraDeFerramentas = criarBarraDeFerramentas(raiz);
  const barraDaArea = criarBarraDaArea(contador.caixa);
  const setaDaCacamba = criarSetaDaBussola(raiz);
  const setaDoPedido = criarSetaDoPedido(raiz);
  const partes = [
    {
      atualizar: (estado: EstadoDoJogo) =>
        contador.atualizar(estado, barraDaArea.atualizar(estado)),
    },
    {
      atualizar: (estado: EstadoDoJogo) =>
        setaDoPedido.atualizar(estado, setaDaCacamba.atualizar(estado)),
    },
    bolso,
    criarMochila(raiz),
    criarRotuloDoAlvo(raiz),
    criarMira(raiz),
    criarAvisoDaRecusa(raiz),
    criarGanhoDoChao(raiz),
    barraDeFerramentas,
  ];
  const medidor = criarMedidorDaPa(raiz);
  const venda = criarAvisoDaVenda(raiz);
  partes.push(medidor, venda);
  return { contador, bolso, barraDeFerramentas, medidor, venda, partes };
}

/** Na praça conta os raros; fora dela, as moedas antigas. */
function mostrarRaro(
  achados: ReturnType<typeof criarAchados>,
  id: Parameters<ReturnType<typeof criarAchados>['raro']>[0],
  estado: EstadoDoJogo,
) {
  if (estado.regiao === 'plaza') achados.raro(id, estado.rarosAchados.length);
  else {
    const moedas = estado.reabertura.moedasAchadas?.filter(Boolean).length ?? 0;
    achados.raro(id, moedas, estado.areas.length);
  }
}

export function criarPainel(pai: HTMLElement): Painel {
  const raiz = criarElemento(pai, 'hud');
  const { contador, bolso, barraDeFerramentas, medidor, venda, partes } = montarPartes(raiz);
  const dicas = criarDicas(raiz);
  const faixa = criarMarco(raiz);
  const achados = criarAchados(raiz);
  const reabertura = criarPainelDaReabertura(raiz);
  const missoes = criarCartaoDasMissoes(raiz);
  const cortina = criarCortina(raiz);
  let ultimo = performance.now();
  let cartoes = false;
  return {
    cortina,
    conquista: achados.conquista,
    avisarLento: dicas.avisarLento,
    definirDicasLigadas: dicas.definirLigado,
    definirSubida: contador.definirSubida,
    negar: bolso.negar,
    definirCartoesAbertos(aberto) {
      cartoes = aberto;
      bolso.definirCartoesAbertos(aberto);
      raiz.classList.toggle('com-cartoes', aberto);
    },
    reagir(evento, estado) {
      venda.reagir(evento, estado);
      if (evento.type === 'raroColetado') bolso.ganho(evento.dinheiro);
      if (evento.type === 'rasteloSolto' && evento.dinheiro > 0) bolso.ganho(evento.dinheiro);
      if (evento.type === 'raroColetado') {
        mostrarRaro(achados, evento.id, estado);
      }
      medidor.reagir(evento);
      barraDeFerramentas.reagir(evento);
      faixa.reagir(evento, estado);
      reabertura.reagir(evento, estado);
      missoes.reagir(evento);
    },
    atualizar(estado) {
      // Na cena do fim só fica o "Pular".
      raiz.classList.toggle('na-cena', podePularFinal(estado));
      for (const parte of partes) parte.atualizar(estado);
      const agora = performance.now();
      // Escondida, a interface não gasta o tempo dos avisos; com os cartões abertos, eles esperam.
      const segundos = raiz.hidden ? 0 : Math.min(1, (agora - ultimo) / 1000);
      ultimo = agora;
      dicas.atualizar(estado, segundos);
      faixa.atualizar(estado, cartoes ? 0 : segundos);
      achados.atualizar(segundos);
      reabertura.atualizar(estado, segundos);
      missoes.atualizar(estado, segundos);
    },
    definirVisivel(visivel) {
      raiz.hidden = !visivel;
    },
  };
}
