// O estado do lote 9: consertos, lojas, chamados e moradores (tópico 162).

import type { ResidentId } from '#configuracao/moradores/moradores';
import { REQUEST } from '#configuracao/pedidos/pedidos';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

export type RequestStage = 'none' | 'offered' | 'accepted';

export interface RequestState {
  stage: RequestStage;
  /** A linha da tabela de chamados em andamento. */
  rule: number;
  /** O morador que pediu (quando a regra aceita qualquer um, o escolhido). */
  giver: ResidentId | null;
  /** Alvo (ou ponto) que o chamado marca, e o quanto já foi feito. */
  targetIndex: number;
  spotX: number;
  spotZ: number;
  progress: number;
  /** Quanto o chamado paga e em que momento da partida foi aceito. */
  prizeDollars: number;
  acceptedAtSeconds: number;
  /** Quando o próximo pode ser oferecido (segundos de partida). */
  nextOfferSeconds: number;
  /** O tipo do último, para não repetir duas vezes seguidas. */
  lastRule: number;
  /** A pessoa já chegou perto e viu o cartão: afastar-se agora é recusar. */
  seen?: boolean;
  /** Os tomates já catados, um bit cada. */
  picked?: number;
}

export interface RevivalState {
  /** O Caramelo está com o osso na boca (parque). */
  boneFound?: boolean;
  repaired: boolean[];
  shopOpen: boolean[];
  /** Tábuas já soltas de cada loja (0 a 3), e o quanto da porta já subiu. */
  shopPlanks: number[];
  shopPaid: boolean[];
  /** Segundos de aluguel guardados em cada loja. */
  rentSeconds: number[];
  /** O que está sendo segurado com E, para o desenho mostrar o anel. */
  holdKind: 'none' | 'repair' | 'shop' | 'gate';
  holdIndex: number;
  holdSeconds: number;
  /** E estava segurado no passo anterior: aceitar um chamado vale só ao apertar. */
  held: boolean;
  request: RequestState;
  requestsDone: number;
  /** Quanto ainda dura a festa das 8 lojas; não vai para o salvamento. */
  partySeconds?: number;
  dogFound: boolean;
  /** Média do dinheiro ganho por segundo nos últimos 5 minutos. */
  incomeRate: number;
  lastMoney: number;
  /** Adubo guardado (só o parque usa). Salvamentos antigos não têm o campo: lê-se como 0. */
  compost?: number;
  /** Moeda antiga por área da feira e do parque (F25). Ausente em partidas antigas. */
  coinsFound?: boolean[];
  coinsAnnounced?: boolean[];
}

export function createRequest(): RequestState {
  return {
    stage: 'none',
    rule: -1,
    giver: null,
    targetIndex: -1,
    spotX: 0,
    spotZ: 0,
    progress: 0,
    prizeDollars: 0,
    acceptedAtSeconds: 0,
    nextOfferSeconds: REQUEST.firstOfferSeconds,
    lastRule: -1,
  };
}

export function createRevival(data: RegionData): RevivalState {
  return {
    repaired: data.repairs.map(() => false),
    shopOpen: data.shops.map(() => false),
    shopPlanks: data.shops.map(() => 0),
    shopPaid: data.shops.map(() => false),
    rentSeconds: data.shops.map(() => 0),
    holdKind: 'none',
    holdIndex: -1,
    holdSeconds: 0,
    held: false,
    request: createRequest(),
    requestsDone: 0,
    dogFound: false,
    incomeRate: 0,
    lastMoney: 0,
    compost: 0,
    coinsFound: data.gate ? data.areas.map(() => false) : [],
    coinsAnnounced: data.gate ? data.areas.map(() => false) : [],
  };
}
