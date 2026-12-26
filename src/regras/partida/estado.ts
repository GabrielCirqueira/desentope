import { WORLD } from '#configuracao/agua/agua-na-tela';
import type { UpgradeLevels } from '#configuracao/comercio/melhorias';
import { LAYERS } from '#configuracao/lixo/resistencia';
import type { RareId } from '#configuracao/raros/raros';
import type { RegionId } from '#configuracao/regioes/regioes';
import { createSelling, type SellingState } from '#regras/comercio/venda';
import { createRunStats, type RunStats } from '#regras/conquistas/resumo-da-partida';
import { type CartState, createCart } from '#regras/feira/carrinho';
import { createGesture, type GestureState } from '#regras/ferramentas/comum/gestos';
import { createTools, type ToolsState } from '#regras/ferramentas/comum/posse-e-troca';
import { createHook, type HookState } from '#regras/ferramentas/gancho/gancho';
import { createJet, type JetState } from '#regras/ferramentas/mangueira/jato';
import { createRakeLoad, type RakeLoad } from '#regras/ferramentas/rastelo/rastelo';
import type { Finale } from '#regras/final/final';
import { createPlayerPose, type PlayerPose } from '#regras/jogador/jogador';
import { createMotion, type PlayerMotion } from '#regras/jogador/movimento';
import { createTargets, type Target } from '#regras/lixo/alvos/alvos';
import { type AreaState, createAreas } from '#regras/lixo/areas/areas';
import { placeTargets } from '#regras/lixo/espalhamento/espalhar';
import { createFloorTool, type FloorToolState } from '#regras/lodo/escovao';
import { createSludge, type Sludge } from '#regras/lodo/lodo';
import { createPets, type PetsState } from '#regras/moradores/bichos';
import { swapRepeatedBig } from '#regras/objetos-grandes/troca-de-repetidos';
import { createToys, type ToysState } from '#regras/parque/brinquedos';
import { createWatering, type WateringState } from '#regras/parque/rega';
import type { NoveltyState } from '#regras/pedidos/novidades';
import { createRevival, type RevivalState } from '#regras/reabertura/reabertura';
import { regionData } from '#regras/regioes/dados-da-regiao';
import type { RegionSlot } from '#regras/regioes/regioes';

/** Coisas que a pessoa já fez pela primeira vez, para as dicas não voltarem. */
export type DoneFlag =
  'wipe' | 'pull' | 'sell' | 'buy' | 'collection' | 'run' | 'pile' | 'big' | 'drain';

export interface GameState {
  seed: number;
  /** Quantas camadas esta partida tem. */
  layerCount: number;
  layerIndex: number;
  piecesLeft: number;
  /** Dano já feito na peça da vez. */
  damage: number;
  pullCooldownSeconds: number;
  money: number;
  levels: UpgradeLevels;
  /** Peças na mochila, por camada. */
  backpack: number[];
  finished: boolean;
  finale: Finale;
  stats: RunStats;
  /** Raros já coletados. Os que esperam coleta saem da semente e das peças tiradas. */
  raresFound: RareId[];
  /** Raros que já foram avisados como aparecidos. Não vai para o arquivo: ao abrir, avisa de novo. */
  raresAnnounced: RareId[];
  /** Tempo jogado, parado quando a partida acaba. */
  playSeconds: number;
  /** O que já foi feito pela primeira vez. */
  done: Record<DoneFlag, boolean>;
  /** A fila das novidades do começo; não vai para o salvamento. */
  novelty: NoveltyState;
  /** Altura da água vista no jogo, que persegue a calculada. */
  waterMeters: number;
  /** As 8 áreas e os alvos da praça. Convivem com as camadas antigas até o tópico 47. */
  areas: AreaState[];
  targets: Target[];
  /** O concreto já nasce livre: partida antiga em que a pessoa tinha mexido nele. */
  lockLifted: boolean;
  /** Um monte ou objeto grande na mira, mas longe demais; -1 se não há. */
  farTarget: number;
  /** O lodo que cobre a praça. */
  sludge: Sludge;
  /** A ferramenta de chão. */
  floorTool: FloorToolState;
  /** A venda em andamento: segurar E na caçamba. */
  selling: SellingState;
  /** O carrinho da feira (lote 10): o arquivo salvo guarda o lugar e o que ele leva. */
  cart: CartState;
  /** O que cada gesto de ferramenta guarda (pá cheia, sequência do pegador). */
  gesture: GestureState;
  /** O gancho no ar, preso ou voltando. */
  hook: HookState;
  /** O jato da mangueira. */
  jet: JetState;
  /** As folhas presas no rastelo, até soltar o botão. */
  rakeLoad: RakeLoad;
  /** As ferramentas de gari: as compradas e a da mão. Ainda não vão para o arquivo salvo (tópico 146). */
  tools: ToolsState;
  /** Consertos, lojas, chamados e moradores (lote 9). */
  revival: RevivalState;
  /** Em que região a pessoa está (lote 10). Só a praça é jogável por enquanto. */
  region: RegionId;
  /** Áreas prontas das regiões que não estão carregadas; a atual lê de `areas`. */
  regionProgress: Partial<Record<RegionId, number>>;
  /** O final foi o "Cidade 100%": tudo consertado nas três regiões. */
  cityPerfect: boolean;
  toys: ToysState;
  pets: PetsState;
  watering: WateringState;
  /** As regiões que a pessoa já pagou para abrir; a praça nunca está aqui. */
  regionsOpen: RegionId[];
  /** As regiões que não estão carregadas, com o que é de cada uma (tópico 184). */
  regionSlots: Partial<Record<RegionId, RegionSlot>>;
  /** Há quanto tempo a mira está no alvo de agora. */
  aimSeconds: number;
  /** O alvo que a mira escolheu, ou -1. */
  aimTarget: number;
  player: PlayerPose;
  /** O Shift estava segurado e a pessoa andou neste passo. Só o desenho lê: abre o campo de visão. */
  running: boolean;
  /** Posição no passo anterior, para o desenho suavizar. */
  previousPlayer: PlayerPose;
  /** A praça desta partida nasceu sem objeto grande repetido três vezes. Partida antiga, não. */
  bigSwapped?: boolean;
  /** Velocidade, pulo e deslize: muda a cada passo e não é salvo. */
  motion: PlayerMotion;
}

/** Os alvos onde a semente os põe, antes de qualquer jogada. */
export function createPlacedTargets(seed: number): Target[] {
  const targets = createTargets(regionData('plaza'));
  placeTargets(regionData('plaza'), targets, seed);
  return targets;
}

export function createInitialState(seed: number, layerCount: number = LAYERS.length): GameState {
  const targets = createPlacedTargets(seed);
  swapRepeatedBig(targets);
  return {
    bigSwapped: true,
    seed,
    layerCount,
    layerIndex: 0,
    piecesLeft: LAYERS[0].pieces,
    damage: 0,
    pullCooldownSeconds: 0,
    money: 0,
    levels: { size: 0, strength: 0, speed: 0, backpack: 0 },
    backpack: LAYERS.map(() => 0),
    finished: false,
    raresFound: [],
    raresAnnounced: [],
    finale: { stage: 'none', seconds: 0 },
    stats: createRunStats(),
    playSeconds: 0,
    novelty: { count: 0, atSeconds: 0 },
    done: {
      wipe: false,
      pull: false,
      sell: false,
      buy: false,
      collection: false,
      run: false,
      pile: false,
      big: false,
      drain: false,
    },
    waterMeters: WORLD.initialWaterMeters,
    areas: createAreas(regionData('plaza'), targets),
    targets,
    sludge: createSludge(regionData('plaza'), targets),
    floorTool: createFloorTool(),
    selling: createSelling(),
    cart: createCart(LAYERS.length),
    gesture: createGesture(),
    hook: createHook(),
    jet: createJet(),
    rakeLoad: createRakeLoad(),
    tools: createTools(),
    revival: createRevival(regionData('plaza')),
    region: 'plaza',
    regionProgress: {},
    cityPerfect: false,
    toys: createToys(),
    pets: createPets(),
    watering: createWatering(),
    regionsOpen: [],
    regionSlots: {},
    aimSeconds: 0,
    aimTarget: -1,
    farTarget: -1,
    lockLifted: false,
    player: createPlayerPose(),
    running: false,
    previousPlayer: createPlayerPose(),
    motion: createMotion(),
  };
}

/**
 * O final do bueiro está acontecendo (tampão ou redemoinho)? Depois dele (`done`) o jogo segue nas
 * outras regiões, então só nestas duas etapas se para de puxar, mirar e limpar.
 */
export function finaleBusy(state: GameState): boolean {
  return state.finale.stage === 'plug' || state.finale.stage === 'draining';
}
