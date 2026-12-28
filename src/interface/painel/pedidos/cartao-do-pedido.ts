// A parte do pedido no cartão das missões: quem chama de longe, a fala de perto, o andamento e o
// verde do final.

import { PAINEL_DA_REABERTURA } from '#configuracao/painel/avisos-da-reabertura';
import type { RETRATOS } from '#configuracao/pedidos/cartao-do-pedido';
import { PEDIDO, type RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { enderecoDoRetrato } from '#interface/painel/pedidos/retrato';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { descreverPedido } from '#interface/pecas/texto-do-pedido';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { regrasDoPedido } from '#regras/pedidos/andamento-do-pedido';
import { comQueFerramenta } from '#regras/pedidos/com-que-ferramenta';
import { type ChaveDoTexto, t } from '#textos/textos';

type Mandante = keyof typeof RETRATOS;
const dinheiro = (valor: number): string => `$${Math.round(valor).toLocaleString('pt-BR')}`;

function criarPartes(pai: HTMLElement) {
  const cartao = criarElemento(pai, 'cartao-pedido');
  cartao.hidden = true;
  const cabeca = criarElemento(cartao, 'quem');
  const rosto = criarElemento(cabeca, 'retrato');
  const imagem = criarElemento(rosto, 'rosto', 'img') as HTMLImageElement;
  imagem.alt = '';
  const nome = criarElemento(cabeca, 'nome', 'span');
  const metros = criarTexto(cabeca, 'missao-detalhe', 'span');
  const fala = criarElemento(cartao, 'fala', 'p');
  const tarefa = criarElemento(cartao, 'meta');
  const barra = criarElemento(cartao, 'barra');
  const enchimento = criarElemento(barra, 'enche');
  const premio = criarElemento(cartao, 'premio');
  const chave = criarElemento(cartao, 'tecla');
  return { cartao, rosto, imagem, nome, metros, fala, tarefa, barra, enchimento, premio, chave };
}

/** Quanto falta andar até quem pediu. */
function metrosAte(estado: EstadoDoJogo, mandante: Mandante): number {
  const pose = poseDoMorador(estado, mandante);
  if (!pose) return 0;
  return Math.hypot(estado.jogador.x - pose.x, estado.jogador.z - pose.z);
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

/** Verde, com o prêmio: o pedido foi cumprido. */
function mostrarPronto(partes: ReturnType<typeof criarPartes>, quantia: number): void {
  partes.cartao.classList.add('pronto');
  partes.enchimento.style.width = '100%';
  partes.metros.set('');
  partes.premio.hidden = false;
  partes.fala.hidden = true;
  partes.chave.hidden = true;
  partes.tarefa.hidden = true;
  partes.premio.textContent = t('requestCard.done', { dinheiro: dinheiro(quantia) });
  partes.rosto.classList.remove('com-prazo');
}

export function criarCartaoDoPedido(pai: HTMLElement) {
  const partes = criarPartes(pai);
  let mandante: Mandante = 'cida';
  let prontoRestante = 0;
  /** O que está escrito agora: só se reescreve quando muda. */
  let escrito = '';

  function escrever(estado: EstadoDoJogo, regras: RegrasDoPedido, longe: boolean): void {
    const { pedido } = estado.reabertura;
    const oferecido = pedido.etapa === 'offered';
    const jeito = comQueFerramenta(estado);
    const chave = `${jeito}-${pedido.etapa}-${pedido.regra}-${mandante}-${pedido.premioEmDinheiro}-${longe}`;
    if (chave === escrito) return;
    escrito = chave;
    const tarefa = descreverPedido(regras, jeito);
    partes.imagem.src = enderecoDoRetrato(mandante);
    const nome = t(`resident.${mandante}` as ChaveDoTexto);
    const premio = dinheiro(pedido.premioEmDinheiro);
    partes.nome.textContent = longe
      ? t('mission.calling', { nome, tarefa, dinheiro: premio })
      : nome;
    partes.fala.textContent = t(regras.chaveDoTexto as ChaveDoTexto);
    partes.tarefa.textContent = tarefa;
    partes.premio.textContent = t('requestCard.prize', { dinheiro: premio });
    partes.chave.textContent = t('requestCard.offer');
    partes.cartao.classList.remove('pronto');
    partes.fala.hidden = !oferecido || longe;
    partes.chave.hidden = !oferecido || longe;
    partes.premio.hidden = longe;
    partes.tarefa.hidden = longe;
  }

  return {
    reagir(evento: EventoDoJogo): void {
      if (evento.type !== 'pedidoCumprido') return;
      prontoRestante = PAINEL_DA_REABERTURA.cartaoProntoEmSegundos;
      escrito = '';
      mostrarPronto(partes, evento.dinheiro);
    },
    /** Devolve se há pedido à mostra. */
    atualizar(estado: EstadoDoJogo, segundos: number): boolean {
      const { pedido } = estado.reabertura;
      prontoRestante = Math.max(0, prontoRestante - segundos);
      const regras = regrasDoPedido(estado, pedido.regra);
      if (pedido.etapa === 'none' || !regras || !pedido.mandante) {
        partes.cartao.hidden = prontoRestante <= 0;
        return prontoRestante > 0;
      }
      mandante = pedido.mandante;
      partes.cartao.hidden = false;
      const metros = metrosAte(estado, mandante);
      const longe = pedido.etapa === 'offered' && metros > PEDIDO.ofertaEmMetros;
      escrever(estado, regras, longe);
      partes.metros.set(longe ? t('mission.callingMeters', { metros: Math.round(metros) }) : '');
      anel(partes, estado, regras);
      const parte = Math.min(1, pedido.progresso / Math.max(1, regras.quantia));
      partes.enchimento.style.width = `${Math.round(parte * 100)}%`;
      return true;
    },
  };
}
