// Do arquivo para o jogo, campo por campo. À direita o nome gravado, que não muda.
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

const jogadorDoArquivo = (arquivo: JogadorNoArquivo): PlayerPose =>
  semAusentes<PlayerPose>({
    x: arquivo.x,
    y: arquivo.y,
    z: arquivo.z,
    yaw: arquivo.yaw,
    pitch: arquivo.pitch,
  });

const carrinhoDoArquivo = (arquivo: CarrinhoNoArquivo): NonNullable<Snapshot['cart']> =>
  semAusentes<NonNullable<Snapshot['cart']>>({
    x: arquivo.x,
    z: arquivo.z,
    yaw: arquivo.yaw,
    load: arquivo.load,
  });

const ferramentasDoArquivo = (arquivo: FerramentasNoArquivo): ToolsState =>
  semAusentes<ToolsState>({
    levels: arquivo.levels,
    held: arquivo.held,
  });

const numerosDoArquivo = (arquivo: NumerosNoArquivo): RunStats =>
  semAusentes<RunStats>({
    sales: arquivo.sales,
    layerEndSeconds: arquivo.layerEndSeconds,
    walkedMeters: arquivo.walkedMeters,
    areaSeconds: arquivo.areaSeconds,
    activitySeconds: arquivo.activitySeconds,
  });

const pedidoDoArquivo = (arquivo: PedidoNoArquivo): RequestState =>
  semAusentes<RequestState>({
    stage: arquivo.stage,
    rule: arquivo.rule,
    giver: arquivo.giver,
    targetIndex: arquivo.targetIndex,
    spotX: arquivo.spotX,
    spotZ: arquivo.spotZ,
    progress: arquivo.progress,
    prizeDollars: arquivo.prizeDollars,
    acceptedAtSeconds: arquivo.acceptedAtSeconds,
    nextOfferSeconds: arquivo.nextOfferSeconds,
    lastRule: arquivo.lastRule,
    seen: arquivo.seen,
    picked: arquivo.picked,
  });

const reaberturaDoArquivo = (arquivo: ReaberturaNoArquivo): RevivalState =>
  semAusentes<RevivalState>({
    repaired: arquivo.repaired,
    shopOpen: arquivo.shopOpen,
    shopPlanks: arquivo.shopPlanks,
    shopPaid: arquivo.shopPaid,
    rentSeconds: arquivo.rentSeconds,
    holdKind: arquivo.holdKind,
    holdIndex: arquivo.holdIndex,
    holdSeconds: arquivo.holdSeconds,
    held: arquivo.held,
    request: arquivo.request && pedidoDoArquivo(arquivo.request),
    requestsDone: arquivo.requestsDone,
    dogFound: arquivo.dogFound,
    incomeRate: arquivo.incomeRate,
    lastMoney: arquivo.lastMoney,
    compost: arquivo.compost,
    coinsFound: arquivo.coinsFound,
    coinsAnnounced: arquivo.coinsAnnounced,
    partySeconds: arquivo.partySeconds,
    boneFound: arquivo.boneFound,
  });

const areaDoArquivo = (arquivo: AreaNoArquivo): AreaState =>
  semAusentes<AreaState>({
    piecesLeft: arquivo.piecesLeft,
    targetsLeft: arquivo.targetsLeft,
    done: arquivo.done,
  });

const alvoDoArquivo = (arquivo: AlvoNoArquivo): Target =>
  semAusentes<Target>({
    index: arquivo.index,
    kind: arquivo.kind,
    area: arquivo.area,
    material: arquivo.material,
    model: arquivo.model,
    x: arquivo.x,
    y: arquivo.y,
    z: arquivo.z,
    rotationY: arquivo.rotationY,
    floats: arquivo.floats,
    upright: arquivo.upright,
    piecesLeft: arquivo.piecesLeft,
    pieces: arquivo.pieces,
    damage: arquivo.damage,
    wash: arquivo.wash,
  });

const regiaoDoArquivo = (arquivo: RegiaoNoArquivo): SavedRegion =>
  semAusentes<SavedRegion>({
    areas: arquivo.areas?.map(areaDoArquivo),
    targets: arquivo.targets?.map(alvoDoArquivo),
    sludge: arquivo.sludge,
    revival: arquivo.revival && reaberturaDoArquivo(arquivo.revival),
  });

const folhasDoArquivo = (arquivo: FolhasNoArquivo): RakeLoad => ({ pieces: arquivo.pieces });

const regioesDoArquivo = (arquivo: RegioesNoArquivo): NonNullable<Snapshot['regions']> =>
  Object.fromEntries(Object.entries(arquivo).map(([id, regiao]) => [id, regiaoDoArquivo(regiao)]));

export const partidaDoArquivo = (arquivo: PartidaNoArquivo): Snapshot =>
  semAusentes<Snapshot>({
    seed: arquivo.seed,
    bigSwapped: arquivo.bigSwapped,
    watered: arquivo.watered,
    mapVersion: arquivo.mapVersion,
    targets: arquivo.targets,
    moved: arquivo.moved,
    sludge: arquivo.sludge,
    money: arquivo.money,
    levels: arquivo.levels,
    tools: arquivo.tools && ferramentasDoArquivo(arquivo.tools),
    revival: arquivo.revival && reaberturaDoArquivo(arquivo.revival),
    backpack: arquivo.backpack,
    rakeLoad: arquivo.rakeLoad && folhasDoArquivo(arquivo.rakeLoad),
    cart: arquivo.cart && carrinhoDoArquivo(arquivo.cart),
    raresFound: arquivo.raresFound,
    finaleStage: arquivo.finaleStage,
    stats: arquivo.stats && numerosDoArquivo(arquivo.stats),
    player: arquivo.player && jogadorDoArquivo(arquivo.player),
    playSeconds: arquivo.playSeconds,
    done: arquivo.done,
    region: arquivo.region,
    regionProgress: arquivo.regionProgress,
    regionsOpen: arquivo.regionsOpen,
    regions: arquivo.regions && regioesDoArquivo(arquivo.regions),
  });
