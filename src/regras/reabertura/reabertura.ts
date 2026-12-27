// O estado da reabertura: consertos, lojas, chamados e moradores.

import type { IdDoMorador } from '#configuracao/moradores/moradores';
import { PEDIDO } from '#configuracao/pedidos/pedidos';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export type EtapaDoPedido = 'none' | 'offered' | 'accepted';

export interface EstadoDoPedido {
  etapa: EtapaDoPedido;
  /** A linha da tabela de chamados em andamento. */
  regra: number;
  /** O morador que pediu (quando a regra aceita qualquer um, o escolhido). */
  mandante: IdDoMorador | null;
  /** Alvo (ou ponto) que o chamado marca, e o quanto já foi feito. */
  indiceDoAlvo: number;
  xDoPonto: number;
  zDoPonto: number;
  progresso: number;
  /** Quanto o chamado paga e em que momento da partida foi feito; depois de aceito, quando foi. */
  premioEmDinheiro: number;
  aceitoEmSegundos: number;
  /** Quando o próximo pode ser oferecido (segundos de partida). */
  proximaOfertaEmSegundos: number;
  /** O tipo do último, para não repetir duas vezes seguidas. */
  ultimaRegra: number;
  /** A pessoa já chegou perto de quem pediu: se o pedido vencer, o próximo demora. */
  visto?: boolean;
  /** Os tomates já catados, um bit cada. */
  escolhido?: number;
}

export interface EstadoDaReabertura {
  /** O Caramelo está com o osso na boca (parque). */
  ossoAchado?: boolean;
  consertado: boolean[];
  shopOpen: boolean[];
  /** Tábuas já soltas de cada loja, e o quanto da porta já subiu. */
  tabuasDaLoja: number[];
  lojaPaga: boolean[];
  /** Segundos de aluguel guardados em cada loja. */
  aluguelEmSegundos: number[];
  /** O que está sendo segurado com E, para o desenho mostrar o anel. */
  tipoDaSegurada: 'none' | 'repair' | 'shop' | 'gate';
  indiceDaSegurada: number;
  seguradaEmSegundos: number;
  /** E estava segurado no passo anterior: aceitar um chamado vale só ao apertar. */
  segurado: boolean;
  pedido: EstadoDoPedido;
  pedidosProntos: number;
  /** Quanto ainda dura a festa das 8 lojas; não vai para o salvamento. */
  festaEmSegundos?: number;
  cachorroAchado: boolean;
  /** Média do dinheiro ganho por segundo nos últimos 5 minutos. */
  taxaDaRenda: number;
  ultimoDinheiro: number;
  /** Adubo guardado (só o parque usa). Salvamentos antigos não têm o campo: lê-se como 0. */
  adubo?: number;
  /** Moeda antiga por área da feira e do parque. Ausente em partidas antigas. */
  moedasAchadas?: boolean[];
  moedasAnunciadas?: boolean[];
}

export function criarPedido(): EstadoDoPedido {
  return {
    etapa: 'none',
    regra: -1,
    mandante: null,
    indiceDoAlvo: -1,
    xDoPonto: 0,
    zDoPonto: 0,
    progresso: 0,
    premioEmDinheiro: 0,
    aceitoEmSegundos: 0,
    proximaOfertaEmSegundos: PEDIDO.primeiraOfertaEmSegundos,
    ultimaRegra: -1,
  };
}

export function criarReabertura(dados: DadosDaRegiao): EstadoDaReabertura {
  return {
    consertado: dados.consertos.map(() => false),
    shopOpen: dados.lojas.map(() => false),
    tabuasDaLoja: dados.lojas.map(() => 0),
    lojaPaga: dados.lojas.map(() => false),
    aluguelEmSegundos: dados.lojas.map(() => 0),
    tipoDaSegurada: 'none',
    indiceDaSegurada: -1,
    seguradaEmSegundos: 0,
    segurado: false,
    pedido: criarPedido(),
    pedidosProntos: 0,
    cachorroAchado: false,
    taxaDaRenda: 0,
    ultimoDinheiro: 0,
    adubo: 0,
    moedasAchadas: dados.gate ? dados.areas.map(() => false) : [],
    moedasAnunciadas: dados.gate ? dados.areas.map(() => false) : [],
  };
}
