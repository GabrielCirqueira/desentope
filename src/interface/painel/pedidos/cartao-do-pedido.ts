// O cartão do pedido: a fala de perto, o aviso pequeno depois de aceito e o verde do final.

import { PAINEL_DA_REABERTURA } from '#configuracao/painel/avisos-da-reabertura';
import type { RETRATOS } from '#configuracao/pedidos/cartao-do-pedido';
import { PEDIDO, PEDIDOS, type RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { svgDoRetrato } from '#interface/painel/pedidos/retrato';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { type ChaveDoTexto, t } from '#textos/textos';

type Mandante = keyof typeof RETRATOS;
const dinheiro = (valor: number): string => `$${Math.round(valor).toLocaleString('pt-BR')}`;

function criarPartes(pai: HTMLElement) {
  const cartao = criarElemento(pai, 'cartao-pedido');
  cartao.hidden = true;
  const cabeca = criarElemento(cartao, 'quem');
  const rosto = criarElemento(cabeca, 'retrato');
  const imagem = criarElemento(rosto, 'rosto');
  const nome = criarElemento(cabeca, 'nome', 'span');
  const fala = criarElemento(cartao, 'fala', 'p');
  const tarefa = criarElemento(cartao, 'meta');
  const barra = criarElemento(cartao, 'barra');
  const enchimento = criarElemento(barra, 'enche');
  const premio = criarElemento(cartao, 'premio');
  const chave = criarElemento(cartao, 'tecla');
  return { cartao, rosto, imagem, nome, fala, tarefa, barra, enchimento, premio, chave };
}

/** Perto o bastante para ouvir o pedido. */
function perto(estado: EstadoDoJogo, mandante: Mandante): boolean {
  const pose = poseDoMorador(estado, mandante);
  if (!pose) return false;
  return Math.hypot(estado.jogador.x - pose.x, estado.jogador.z - pose.z) <= PEDIDO.ofertaEmMetros;
}

/** O anel em volta do retrato enquanto o prêmio vale o dobro. */
function anel(
  partes: ReturnType<typeof criarPartes>,
  estado: EstadoDoJogo,
  regras: RegrasDoPedido,
): void {
  const { pedido } = estado.reabertura;
  const passou = estado.segundosJogados - pedido.aceitoEmSegundos;
  const restante =
    pedido.etapa === 'accepted' && regras.bonusEmSegundos ? regras.bonusEmSegundos : 0;
  const parte = restante > 0 ? Math.max(0, 1 - passou / restante) : 0;
  partes.rosto.classList.toggle('com-prazo', parte > 0);
  partes.rosto.style.setProperty('--resta', `${Math.round(parte * 360)}deg`);
}

export function criarCartaoDoPedido(pai: HTMLElement) {
  const partes = criarPartes(pai);
  let mandante: Mandante = 'cida';
  let prontoRestante = 0;
  /** O que está escrito agora: só se reescreve quando muda. */
  let escrito = '';

  function escrever(estado: EstadoDoJogo, regras: RegrasDoPedido): void {
    const { pedido } = estado.reabertura;
    const oferecido = pedido.etapa === 'offered';
    const chave = `${pedido.etapa}-${pedido.regra}-${mandante}-${pedido.premioEmDinheiro}`;
    if (chave === escrito) return;
    escrito = chave;
    partes.imagem.innerHTML = svgDoRetrato(mandante);
    partes.nome.textContent = t(`resident.${mandante}` as ChaveDoTexto);
    partes.fala.textContent = t(regras.chaveDoTexto as ChaveDoTexto);
    partes.tarefa.textContent = t(`requestCard.short.${regras.meta}` as ChaveDoTexto);
    const premio = dinheiro(pedido.premioEmDinheiro);
    partes.premio.textContent = t('requestCard.prize', { dinheiro: premio });
    partes.chave.textContent = t('requestCard.offer');
    partes.cartao.classList.toggle('pronto', false);
    partes.fala.hidden = !oferecido;
    partes.chave.hidden = !oferecido;
    partes.tarefa.hidden = oferecido;
    partes.barra.hidden = oferecido;
  }

  function comemorar(quantia: number): void {
    prontoRestante = PAINEL_DA_REABERTURA.cartaoProntoEmSegundos;
    escrito = '';
    partes.cartao.classList.add('pronto');
    partes.enchimento.style.width = '100%';
    partes.fala.hidden = true;
    partes.chave.hidden = true;
    partes.tarefa.hidden = true;
    partes.barra.hidden = false;
    partes.premio.textContent = t('requestCard.done', { dinheiro: dinheiro(quantia) });
    partes.rosto.classList.remove('com-prazo');
  }

  return {
    reagir(evento: EventoDoJogo): void {
      if (evento.type === 'pedidoCumprido') comemorar(evento.dinheiro);
    },
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      const { pedido } = estado.reabertura;
      prontoRestante = Math.max(0, prontoRestante - segundos);
      const regras = PEDIDOS[pedido.regra];
      if (pedido.etapa === 'none' || !regras || !pedido.mandante) {
        partes.cartao.hidden = prontoRestante <= 0;
        return;
      }
      mandante = pedido.mandante;
      partes.cartao.hidden = pedido.etapa === 'offered' && !perto(estado, mandante);
      escrever(estado, regras);
      anel(partes, estado, regras);
      const parte = Math.min(1, pedido.progresso / Math.max(1, regras.quantia));
      partes.enchimento.style.width = `${Math.round(parte * 100)}%`;
    },
  };
}
