// Os avisos de conserto, loja e região.
import { FESTA } from '#configuracao/moradores/moradores';
import { PAINEL_DA_REABERTURA } from '#configuracao/painel/avisos-da-reabertura';
import { enderecoDoRetrato } from '#interface/painel/pedidos/retrato';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { temPegadas } from '#regras/pedidos/sujeira-fresca';
import { type DadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

const dinheiro = (valor: number): string => `$${Math.round(valor).toLocaleString('pt-BR')}`;

interface Aviso {
  /** O que está escrito: o mesmo texto não aparece duas vezes ao mesmo tempo. */
  escrito: string;
  elemento: HTMLElement;
  restante: number;
}

function linha(pai: HTMLElement, className: string, texto: string): void {
  criarElemento(pai, className, 'span').textContent = texto;
}

interface TextoDoAviso {
  titulo: string;
  detalhe: string;
  tipo: string;
  /** O rosto de quem fala, se houver. */
  rosto?: string;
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
    case 'objetivoPago':
      return {
        titulo: t('mission.stepPaid'),
        detalhe: `+${dinheiro(evento.dinheiro)}`,
        tipo: 'aluguel',
      };
    case 'aluguelPago':
      return { titulo: `+${dinheiro(evento.dinheiro)}`, detalhe: t('shop.rent'), tipo: 'aluguel' };
    default:
      return null;
  }
}

/** O Léo suja o que já estava limpo; no pedido dele, foi o Seu Jorge. */
function avisoDeQuemSujou({ reabertura: { pedido } }: EstadoDoJogo): TextoDoAviso {
  const quem = pedido.mandante === 'leo' ? 'jorge' : 'leo';
  const nome = t(`resident.${quem}`);
  return {
    titulo: t('request.freshDirt', { nome }),
    detalhe: '',
    tipo: 'conserto',
    rosto: enderecoDoRetrato(quem),
  };
}

/** O que há de novo na feira, na primeira vez. */
const FALA_DA_CHEGADA: TextoDoAviso = {
  titulo: t('resident.manoel'),
  detalhe: t('region.marketArrival'),
  tipo: 'pedido',
};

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
    case 'entrouNaRegiao':
      return evento.primeiraVez && evento.regiao === 'market' ? FALA_DA_CHEGADA : null;
    case 'brinquedoUsado':
      return { titulo: t(`toy.${evento.id}` as ChaveDoTexto), detalhe: '', tipo: 'pedido' };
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
        ...(evento.mandante ? { rosto: enderecoDoRetrato(evento.mandante) } : {}),
      };
    case 'cachorroEncontrado':
      return { titulo: t('request.dogFound'), detalhe: '', tipo: 'pedido' };
    default:
      return avisoDeDinheiro(evento);
  }
}

/** Faixas de loja aberta, aluguel e prêmio. */
export function criarPainelDaReabertura(pai: HTMLElement) {
  const avisos = criarElemento(pai, 'avisos-vida');
  avisos.setAttribute('role', 'status');
  const faixa = criarElemento(pai, 'faixa-festa');
  linha(faixa, 'faixa-titulo', t('party.title'));
  linha(faixa, 'detalhe', t('party.text'));
  faixa.hidden = true;
  const mostrado: Aviso[] = [];

  const empurrar = (texto: TextoDoAviso): void => {
    const { titulo, detalhe, tipo } = texto;
    const restante =
      texto === FALA_DA_CHEGADA
        ? PAINEL_DA_REABERTURA.falaEmSegundos
        : PAINEL_DA_REABERTURA.avisoEmSegundos;
    const escrito = `${titulo}|${detalhe}`;
    const igual = mostrado.find((aviso) => aviso.escrito === escrito);
    if (igual) {
      igual.restante = restante;
      return;
    }
    const elemento = criarElemento(avisos, `aviso-vida ${tipo}`);
    if (texto.rosto) {
      const imagem = criarElemento(elemento, 'aviso-rosto', 'img') as HTMLImageElement;
      imagem.src = texto.rosto;
      imagem.alt = '';
    }
    linha(elemento, 'aviso-titulo', titulo);
    if (detalhe) linha(elemento, 'detalhe', detalhe);
    mostrado.push({ escrito, elemento, restante });
    while (mostrado.length > PAINEL_DA_REABERTURA.avisosMostrados)
      mostrado.shift()?.elemento.remove();
  };

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      const texto =
        evento.type === 'pedidoOferecido' && temPegadas(estado)
          ? avisoDeQuemSujou(estado)
          : avisoDoEvento(evento, dadosDe(estado));
      if (texto) empurrar(texto);
    },
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      for (const [indice, item] of [...mostrado.entries()].reverse()) {
        item.restante -= segundos;
        if (item.restante > 0) continue;
        item.elemento.remove();
        mostrado.splice(indice, 1);
      }
      // A faixa fica nos primeiros segundos da festa; a roda na fonte dura mais.
      const restante = estado.reabertura.festaEmSegundos ?? 0;
      faixa.hidden = restante <= FESTA.segundosParaJuntar - FESTA.faixaEmSegundos;
    },
  };
}
