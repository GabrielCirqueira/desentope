// Do jogo para o arquivo, campo por campo. À esquerda o nome gravado, que não muda; à direita o do jogo.
// A ordem dos campos também é a do arquivo.
import type {
  AlvoNoArquivo,
  AreaNoArquivo,
  CarrinhoNoArquivo,
  FerramentasNoArquivo,
  FolhasNoArquivo,
  JogadorNoArquivo,
  NumerosNoArquivo,
  PartidaNoArquivo,
  PedidoNoArquivo,
  ReaberturaNoArquivo,
  RegiaoNoArquivo,
  RegioesNoArquivo,
} from '#plataforma/partida-salva/formato';
import { semAusentes } from '#plataforma/partida-salva/sem-ausentes';
import type { RunStats } from '#regras/conquistas/resumo-da-partida';
import type { ToolsState } from '#regras/ferramentas/comum/posse-e-troca';
import type { RakeLoad } from '#regras/ferramentas/rastelo/rastelo';
import type { PlayerPose } from '#regras/jogador/jogador';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { AreaState } from '#regras/lixo/areas/areas';
import type { Snapshot } from '#regras/partida/partida-salva';
import type { RequestState, RevivalState } from '#regras/reabertura/reabertura';
import type { SavedRegion } from '#regras/regioes/regioes';

const jogadorParaArquivo = (estado: PlayerPose): JogadorNoArquivo =>
  semAusentes<JogadorNoArquivo>({
    x: estado.x,
    y: estado.y,
    z: estado.z,
    yaw: estado.yaw,
    pitch: estado.pitch,
  });

const carrinhoParaArquivo = (estado: NonNullable<Snapshot['cart']>): CarrinhoNoArquivo =>
  semAusentes<CarrinhoNoArquivo>({
    x: estado.x,
    z: estado.z,
    yaw: estado.yaw,
    load: estado.load,
  });

const ferramentasParaArquivo = (estado: ToolsState): FerramentasNoArquivo =>
  semAusentes<FerramentasNoArquivo>({
    levels: estado.levels,
    held: estado.held,
  });

const numerosParaArquivo = (estado: RunStats): NumerosNoArquivo =>
  semAusentes<NumerosNoArquivo>({
    sales: estado.sales,
    layerEndSeconds: estado.layerEndSeconds,
    walkedMeters: estado.walkedMeters,
    areaSeconds: estado.areaSeconds,
    activitySeconds: estado.activitySeconds,
  });

const pedidoParaArquivo = (estado: RequestState): PedidoNoArquivo =>
  semAusentes<PedidoNoArquivo>({
    stage: estado.stage,
    rule: estado.rule,
    giver: estado.giver,
    targetIndex: estado.targetIndex,
    spotX: estado.spotX,
    spotZ: estado.spotZ,
    progress: estado.progress,
    prizeDollars: estado.prizeDollars,
    acceptedAtSeconds: estado.acceptedAtSeconds,
    nextOfferSeconds: estado.nextOfferSeconds,
    lastRule: estado.lastRule,
    seen: estado.seen,
    picked: estado.picked,
  });

const reaberturaParaArquivo = (estado: RevivalState): ReaberturaNoArquivo =>
  semAusentes<ReaberturaNoArquivo>({
    repaired: estado.repaired,
    shopOpen: estado.shopOpen,
    shopPlanks: estado.shopPlanks,
    shopPaid: estado.shopPaid,
    rentSeconds: estado.rentSeconds,
    holdKind: estado.holdKind,
    holdIndex: estado.holdIndex,
    holdSeconds: estado.holdSeconds,
    held: estado.held,
    request: estado.request && pedidoParaArquivo(estado.request),
    requestsDone: estado.requestsDone,
    dogFound: estado.dogFound,
    incomeRate: estado.incomeRate,
    lastMoney: estado.lastMoney,
    compost: estado.compost,
    coinsFound: estado.coinsFound,
    coinsAnnounced: estado.coinsAnnounced,
    partySeconds: estado.partySeconds,
    boneFound: estado.boneFound,
  });

const areaParaArquivo = (estado: AreaState): AreaNoArquivo =>
  semAusentes<AreaNoArquivo>({
    piecesLeft: estado.piecesLeft,
    targetsLeft: estado.targetsLeft,
    done: estado.done,
  });

const alvoParaArquivo = (estado: Target): AlvoNoArquivo =>
  semAusentes<AlvoNoArquivo>({
    index: estado.index,
    kind: estado.kind,
    area: estado.area,
    material: estado.material,
    model: estado.model,
    x: estado.x,
    y: estado.y,
    z: estado.z,
    rotationY: estado.rotationY,
    floats: estado.floats,
    upright: estado.upright,
    piecesLeft: estado.piecesLeft,
    pieces: estado.pieces,
    damage: estado.damage,
    wash: estado.wash,
  });

const regiaoParaArquivo = (estado: SavedRegion): RegiaoNoArquivo =>
  semAusentes<RegiaoNoArquivo>({
    areas: estado.areas?.map(areaParaArquivo),
    targets: estado.targets?.map(alvoParaArquivo),
    sludge: estado.sludge,
    revival: estado.revival && reaberturaParaArquivo(estado.revival),
  });

const folhasParaArquivo = (estado: RakeLoad): FolhasNoArquivo => ({ pieces: estado.pieces });

const regioesParaArquivo = (estado: NonNullable<Snapshot['regions']>): RegioesNoArquivo =>
  Object.fromEntries(Object.entries(estado).map(([id, regiao]) => [id, regiaoParaArquivo(regiao)]));

export const partidaParaArquivo = (estado: Snapshot): PartidaNoArquivo =>
  semAusentes<PartidaNoArquivo>({
    seed: estado.seed,
    bigSwapped: estado.bigSwapped,
    watered: estado.watered,
    mapVersion: estado.mapVersion,
    targets: estado.targets,
    moved: estado.moved,
    sludge: estado.sludge,
    money: estado.money,
    levels: estado.levels,
    tools: estado.tools && ferramentasParaArquivo(estado.tools),
    revival: estado.revival && reaberturaParaArquivo(estado.revival),
    backpack: estado.backpack,
    rakeLoad: estado.rakeLoad && folhasParaArquivo(estado.rakeLoad),
    cart: estado.cart && carrinhoParaArquivo(estado.cart),
    raresFound: estado.raresFound,
    finaleStage: estado.finaleStage,
    stats: estado.stats && numerosParaArquivo(estado.stats),
    player: estado.player && jogadorParaArquivo(estado.player),
    playSeconds: estado.playSeconds,
    done: estado.done,
    region: estado.region,
    regionProgress: estado.regionProgress,
    regionsOpen: estado.regionsOpen,
    regions: estado.regions && regioesParaArquivo(estado.regions),
  });
