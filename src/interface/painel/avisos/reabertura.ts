// Os avisos de conserto, loja e região.
import { FESTA } from '#configuracao/moradores/moradores';
import { PAINEL_DA_REABERTURA } from '#configuracao/painel/avisos-da-reabertura';
import { criarCartaoDoPedido } from '#interface/painel/pedidos/cartao-do-pedido';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { type DadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

const dinheiro = (valor: number): string => `$${Math.round(valor).toLocaleString('pt-BR')}`;

interface Aviso {
  elemento: HTMLElement;
  esquerda: number;
}

function linha(pai: HTMLElement, className: string, texto: string): void {
  criarElemento(pai, className, 'span').textContent = texto;
}

interface TextoDoAviso {
  titulo: string;
  detalhe: string;
  tipo: string;
}

/** O aviso de dinheiro que entrou sem ser de venda. */
function avisoDeDinheiro(evento: EventoDoJogo): TextoDoAviso | null {
  switch (evento.type) {
    case 'aluguelDaBarraca':
      return { titulo: t('stall.rent'), detalhe: `+${dinheiro(evento.dinheiro)}`, tipo: 'aluguel' };
    case 'plantaRegada':
      return {
        titulo: t('plant.watered'),
        detalhe: `+${dinheiro(evento.dinheiro)}`,
        tipo: 'aluguel',
      };
    case 'bonusDoGrande':
      return { titulo: t('big.bonus'), detalhe: `+${dinheiro(evento.dinheiro)}`, tipo: 'aluguel' };
    case 'aluguelPago':
      return { titulo: `+${dinheiro(evento.dinheiro)}`, detalhe: t('shop.rent'), tipo: 'aluguel' };
    default:
      return null;
  }
}

/** O aviso que cada evento da reabertura mostra, se mostrar algum. */
function avisoDoEvento(evento: EventoDoJogo, dados: DadosDaRegiao): TextoDoAviso | null {
  switch (evento.type) {
    case 'lojaAberta': {
      const loja = dados.lojas[evento.indice];
      if (!loja) return null;
      const nome = t(loja.chaveDoNome as ChaveDoTexto).toUpperCase();
      return {
        titulo: t('shop.reopened', { nome }),
        detalhe: t(`perk.${loja.vantagem}` as ChaveDoTexto),
        tipo: 'loja',
      };
    }
    case 'regiaoAberta':
      return {
        titulo: t('region.opened', { nome: t(`region.${evento.regiao}`).toUpperCase() }),
        detalhe: '',
        tipo: 'loja',
      };
    case 'regiaoLimpa':
      return {
        titulo: t(`regionClean.${evento.regiao}` as ChaveDoTexto),
        detalhe: '',
        tipo: 'aluguel',
      };
    case 'brinquedoUsado':
      return { titulo: t(`toy.${evento.id}` as ChaveDoTexto), detalhe: '', tipo: 'pedido' };
    case 'finalAcabou':
      return { titulo: t('city.plaza'), detalhe: t('city.plazaDetail'), tipo: 'loja' };
    case 'cidadeLimpa':
      return {
        titulo: t(evento.perfeito ? 'city.perfect' : 'city.cleaned'),
        detalhe: t('city.thanks'),
        tipo: 'loja',
      };
    case 'consertoPronto': {
      return {
        titulo: t('repair.thanks'),
        detalhe: evento.ponta > 0 ? `+${dinheiro(evento.ponta)}` : '',
        tipo: 'conserto',
      };
    }
    case 'pedidoCumprido':
      return {
        titulo: t('request.done'),
        detalhe: `+${dinheiro(evento.dinheiro)}`,
        tipo: 'pedido',
      };
    case 'cachorroEncontrado':
      return { titulo: t('request.dogFound'), detalhe: '', tipo: 'pedido' };
    default:
      return avisoDeDinheiro(evento);
  }
}

/** Faixas de loja aberta, aluguel e prêmio, e o cartão do pedido de um morador. */
export function criarPainelDaReabertura(pai: HTMLElement) {
  const avisos = criarElemento(pai, 'avisos-vida');
  avisos.setAttribute('role', 'status');
  const cartao = criarCartaoDoPedido(pai);
  const faixa = criarElemento(pai, 'faixa-festa');
  linha(faixa, 'faixa-titulo', t('party.title'));
  linha(faixa, 'detalhe', t('party.text'));
  faixa.hidden = true;
  const mostrado: Aviso[] = [];

  const empurrar = (titulo: string, detalhe: string, tipo: string): void => {
    const elemento = criarElemento(avisos, `aviso-vida ${tipo}`);
    linha(elemento, 'aviso-titulo', titulo);
    if (detalhe) linha(elemento, 'detalhe', detalhe);
    mostrado.push({ elemento, esquerda: PAINEL_DA_REABERTURA.avisoEmSegundos });
    while (mostrado.length > PAINEL_DA_REABERTURA.avisosMostrados)
      mostrado.shift()?.elemento.remove();
  };

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      const texto = avisoDoEvento(evento, dadosDe(estado));
      if (texto) empurrar(texto.titulo, texto.detalhe, texto.tipo);
      cartao.reagir(evento);
    },
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      for (const [indice, item] of [...mostrado.entries()].reverse()) {
        item.esquerda -= segundos;
        if (item.esquerda > 0) continue;
        item.elemento.remove();
        mostrado.splice(indice, 1);
      }
      cartao.atualizar(estado, segundos);
      // A faixa fica nos primeiros segundos da festa; a roda na fonte dura mais.
      const esquerda = estado.reabertura.festaEmSegundos ?? 0;
      faixa.hidden = esquerda <= FESTA.segundosParaJuntar - FESTA.faixaEmSegundos;
    },
  };
}
