// O arquivo salvo, exatamente como é gravado. Os nomes ficam em inglês para sempre: mudar um deles
// quebra a partida de quem já joga. O jogo usa os próprios nomes; quem traduz são os vizinhos
// `estado-para-arquivo.ts` e `arquivo-para-estado.ts`.
import type { NumerosDaCorrida } from '#regras/conquistas/resumo-da-partida';
import type { EtapaDoFinal } from '#regras/final/final';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { AlvoDoMoveu, AlvoSalvo } from '#regras/partida/alvos-e-carrinho-salvos';
import type { Retrato } from '#regras/partida/partida-salva';
import type { EstadoDaReabertura, EtapaDoPedido } from '#regras/reabertura/reabertura';
import type { RegioesSalvas } from '#regras/regioes/guardar-regioes';

type Regiao = RegioesSalvas['regiao'];
type Ferramenta = NonNullable<Retrato['ferramentas']['segurado']>;

export interface JogadorNoArquivo {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
}

export interface CarrinhoNoArquivo {
  x: number;
  z: number;
  yaw: number;
  load: number[];
}

export interface FerramentasNoArquivo {
  levels: Partial<Record<Ferramenta, number>>;
  held: Ferramenta | null;
}

export interface FolhasNoArquivo {
  pieces: number[];
}

export interface NumerosNoArquivo {
  sales: number;
  layerEndSeconds: number[];
  walkedMeters: number;
  areaSeconds: number[];
  activitySeconds: NumerosDaCorrida['atividadeEmSegundos'];
}

export interface PedidoNoArquivo {
  stage: EtapaDoPedido;
  rule: number;
  giver: EstadoDaReabertura['pedido']['mandante'];
  targetIndex: number;
  spotX: number;
  spotZ: number;
  progress: number;
  prizeDollars: number;
  acceptedAtSeconds: number;
  nextOfferSeconds: number;
  lastRule: number;
  seen?: boolean | undefined;
  picked?: number | undefined;
}

export interface ReaberturaNoArquivo {
  repaired: boolean[];
  shopOpen: boolean[];
  shopPlanks: number[];
  shopPaid: boolean[];
  rentSeconds: number[];
  holdKind: EstadoDaReabertura['tipoDaSegurada'];
  holdIndex: number;
  holdSeconds: number;
  held: boolean;
  request: PedidoNoArquivo;
  requestsDone: number;
  dogFound: boolean;
  incomeRate: number;
  lastMoney: number;
  compost?: number | undefined;
  coinsFound?: boolean[] | undefined;
  coinsAnnounced?: boolean[] | undefined;
  partySeconds?: number | undefined;
  boneFound?: boolean | undefined;
}

export interface AreaNoArquivo {
  piecesLeft: number;
  targetsLeft: number;
  done: boolean;
}

/** Na feira e no parque o alvo vai inteiro. */
export interface AlvoNoArquivo {
  index: number;
  kind: Alvo['tipo'];
  area: number;
  material: Alvo['material'];
  model: Alvo['model'];
  x: number;
  y: number;
  z: number;
  rotationY: number;
  floats: boolean;
  upright: boolean;
  piecesLeft: number;
  pieces: number;
  damage: number;
  wash: number;
}

export interface RegiaoNoArquivo {
  areas: AreaNoArquivo[];
  targets: AlvoNoArquivo[];
  sludge: string;
  revival: ReaberturaNoArquivo;
}

export type RegioesNoArquivo = Partial<Record<Regiao, RegiaoNoArquivo>>;

/** Campo opcional: partida de antes dele existir não o tem. */
export interface PartidaNoArquivo {
  seed: number;
  bigSwapped?: boolean | undefined;
  watered?: number[] | undefined;
  mapVersion: number;
  targets: AlvoSalvo[];
  moved: AlvoDoMoveu[];
  sludge: string;
  money: number;
  levels: Retrato['niveis'];
  tools?: FerramentasNoArquivo | undefined;
  revival?: ReaberturaNoArquivo | undefined;
  backpack: number[];
  rakeLoad?: FolhasNoArquivo | undefined;
  cart?: CarrinhoNoArquivo | undefined;
  raresFound: Retrato['rarosAchados'];
  finaleStage: EtapaDoFinal;
  stats?: NumerosNoArquivo | undefined;
  player: JogadorNoArquivo;
  playSeconds: number;
  done: Retrato['done'];
  region?: Regiao | undefined;
  regionProgress?: Partial<Record<Regiao, number>> | undefined;
  regionsOpen?: Regiao[] | undefined;
  regions?: RegioesNoArquivo | undefined;
  trackedMission?: string | null | undefined;
  chaptersPaid?: string[] | undefined;
  chapterSteps?: Record<string, ObjetivosNoArquivo> | undefined;
}

/** Os objetivos já prontos de um capítulo em andamento e quanto pagaram. */
export interface ObjetivosNoArquivo {
  done: number[];
  paid: number;
}

/** Uma linha das amostras de ritmo, guardadas à parte (`samples.v1`). */
export interface AmostraNoArquivo {
  minute: number;
  dirtLeft: number;
  money: number;
  levels: Record<string, number>;
}
