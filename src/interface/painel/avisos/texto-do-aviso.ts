// O que cada aviso de conserto, loja, pedido e região diz.
import { enderecoDoRetrato } from '#interface/painel/pedidos/retrato';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

export const dinheiro = (valor: number): string => `$${Math.round(valor).toLocaleString('pt-BR')}`;

export interface TextoDoAviso {
  titulo: string;
  detalhe: string;
  tipo: string;
  /** O rosto de quem fala, se houver. */
  rosto?: string;
}

/** O aviso de dinheiro que entrou sem ser de venda. */
function avisoDeDinheiro(evento: EventoDoJogo): TextoDoAviso | null {
  switch (evento.type) {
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
    default:
      return null;
  }
}

/** O Léo suja o que já estava limpo; no pedido dele, foi o Seu Jorge. */
export function avisoDeQuemSujou({ reabertura: { pedido } }: EstadoDoJogo): TextoDoAviso {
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
export const FALA_DA_CHEGADA: TextoDoAviso = {
  titulo: t('resident.manoel'),
  detalhe: t('region.marketArrival'),
  tipo: 'pedido',
};

/** O aviso que cada evento da reabertura mostra, se mostrar algum. */
export function avisoDoEvento(evento: EventoDoJogo, dados: DadosDaRegiao): TextoDoAviso | null {
  switch (evento.type) {
    case 'lojaAberta': {
      const loja = dados.lojas[evento.indice];
      if (!loja) return null;
      return {
        // A frase vem pronta por loja: o gênero não se monta no código.
        titulo: t(loja.chaveDoNome.replace('shop.', 'shopReopened.') as ChaveDoTexto),
        detalhe: t(`perk.${loja.vantagem}` as ChaveDoTexto),
        tipo: 'loja',
      };
    }
    case 'regiaoAberta':
      return {
        titulo: t(`regionOpened.${evento.regiao}` as ChaveDoTexto),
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
