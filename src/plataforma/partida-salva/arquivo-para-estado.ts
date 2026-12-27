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
import type { NumerosDaCorrida } from '#regras/conquistas/resumo-da-partida';
import type { EstadoDasFerramentas } from '#regras/ferramentas/comum/posse-e-troca';
import type { CargaDoRastelo } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { PoseDoJogador } from '#regras/jogador/jogador';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDaArea } from '#regras/lixo/areas/areas';
import type { Retrato } from '#regras/partida/partida-salva';
import type { EstadoDaReabertura, EstadoDoPedido } from '#regras/reabertura/reabertura';
import type { RegiaoSalva } from '#regras/regioes/guardar-regioes';

const jogadorDoArquivo = (arquivo: JogadorNoArquivo): PoseDoJogador =>
  semAusentes<PoseDoJogador>({
    x: arquivo.x,
    y: arquivo.y,
    z: arquivo.z,
    giro: arquivo.yaw,
    inclinacao: arquivo.pitch,
  });

const carrinhoDoArquivo = (arquivo: CarrinhoNoArquivo): NonNullable<Retrato['carrinho']> =>
  semAusentes<NonNullable<Retrato['carrinho']>>({
    x: arquivo.x,
    z: arquivo.z,
    giro: arquivo.yaw,
    carga: arquivo.load,
  });

const ferramentasDoArquivo = (arquivo: FerramentasNoArquivo): EstadoDasFerramentas =>
  semAusentes<EstadoDasFerramentas>({
    niveis: arquivo.levels,
    segurado: arquivo.held,
  });

const numerosDoArquivo = (arquivo: NumerosNoArquivo): NumerosDaCorrida =>
  semAusentes<NumerosDaCorrida>({
    vendas: arquivo.sales,
    fimDaAreaEmSegundos: arquivo.layerEndSeconds,
    metrosAndados: arquivo.walkedMeters,
    areaEmSegundos: arquivo.areaSeconds,
    atividadeEmSegundos: arquivo.activitySeconds,
  });

const pedidoDoArquivo = (arquivo: PedidoNoArquivo): EstadoDoPedido =>
  semAusentes<EstadoDoPedido>({
    etapa: arquivo.stage,
    regra: arquivo.rule,
    mandante: arquivo.giver,
    indiceDoAlvo: arquivo.targetIndex,
    xDoPonto: arquivo.spotX,
    zDoPonto: arquivo.spotZ,
    progresso: arquivo.progress,
    premioEmDinheiro: arquivo.prizeDollars,
    aceitoEmSegundos: arquivo.acceptedAtSeconds,
    proximaOfertaEmSegundos: arquivo.nextOfferSeconds,
    ultimaRegra: arquivo.lastRule,
    visto: arquivo.seen,
    escolhido: arquivo.picked,
  });

const reaberturaDoArquivo = (arquivo: ReaberturaNoArquivo): EstadoDaReabertura =>
  semAusentes<EstadoDaReabertura>({
    consertado: arquivo.repaired,
    shopOpen: arquivo.shopOpen,
    tabuasDaLoja: arquivo.shopPlanks,
    lojaPaga: arquivo.shopPaid,
    aluguelEmSegundos: arquivo.rentSeconds,
    tipoDaSegurada: arquivo.holdKind,
    indiceDaSegurada: arquivo.holdIndex,
    seguradaEmSegundos: arquivo.holdSeconds,
    segurado: arquivo.held,
    pedido: arquivo.request && pedidoDoArquivo(arquivo.request),
    pedidosProntos: arquivo.requestsDone,
    cachorroAchado: arquivo.dogFound,
    taxaDaRenda: arquivo.incomeRate,
    ultimoDinheiro: arquivo.lastMoney,
    adubo: arquivo.compost,
    moedasAchadas: arquivo.coinsFound,
    moedasAnunciadas: arquivo.coinsAnnounced,
    festaEmSegundos: arquivo.partySeconds,
    ossoAchado: arquivo.boneFound,
  });

const areaDoArquivo = (arquivo: AreaNoArquivo): EstadoDaArea =>
  semAusentes<EstadoDaArea>({
    pecasRestantes: arquivo.piecesLeft,
    alvosRestantes: arquivo.targetsLeft,
    done: arquivo.done,
  });

const alvoDoArquivo = (arquivo: AlvoNoArquivo): Alvo =>
  semAusentes<Omit<Alvo, 'arrasto'>>({
    indice: arquivo.index,
    tipo: arquivo.kind,
    area: arquivo.area,
    material: arquivo.material,
    model: arquivo.model,
    x: arquivo.x,
    y: arquivo.y,
    z: arquivo.z,
    rotationY: arquivo.rotationY,
    boias: arquivo.floats,
    emPe: arquivo.upright,
    pecasRestantes: arquivo.piecesLeft,
    pecas: arquivo.pieces,
    dano: arquivo.damage,
    lavagem: arquivo.wash,
  });

const regiaoDoArquivo = (arquivo: RegiaoNoArquivo): RegiaoSalva =>
  semAusentes<RegiaoSalva>({
    areas: arquivo.areas?.map(areaDoArquivo),
    alvos: arquivo.targets?.map(alvoDoArquivo),
    lodo: arquivo.sludge,
    reabertura: arquivo.revival && reaberturaDoArquivo(arquivo.revival),
  });

const folhasDoArquivo = (arquivo: FolhasNoArquivo): CargaDoRastelo => ({ pecas: arquivo.pieces });

const regioesDoArquivo = (arquivo: RegioesNoArquivo): NonNullable<Retrato['regioes']> =>
  Object.fromEntries(Object.entries(arquivo).map(([id, regiao]) => [id, regiaoDoArquivo(regiao)]));

export const partidaDoArquivo = (arquivo: PartidaNoArquivo): Retrato =>
  semAusentes<Retrato>({
    semente: arquivo.seed,
    grandeTrocado: arquivo.bigSwapped,
    regado: arquivo.watered,
    versaoDoMapa: arquivo.mapVersion,
    alvos: arquivo.targets,
    moveu: arquivo.moved,
    lodo: arquivo.sludge,
    dinheiro: arquivo.money,
    niveis: arquivo.levels,
    ferramentas: arquivo.tools && ferramentasDoArquivo(arquivo.tools),
    reabertura: arquivo.revival && reaberturaDoArquivo(arquivo.revival),
    backpack: arquivo.backpack,
    cargaDoRastelo: arquivo.rakeLoad && folhasDoArquivo(arquivo.rakeLoad),
    carrinho: arquivo.cart && carrinhoDoArquivo(arquivo.cart),
    rarosAchados: arquivo.raresFound,
    etapaDoFinal: arquivo.finaleStage,
    numeros: arquivo.stats && numerosDoArquivo(arquivo.stats),
    jogador: arquivo.player && jogadorDoArquivo(arquivo.player),
    segundosJogados: arquivo.playSeconds,
    done: arquivo.done,
    regiao: arquivo.region,
    progressoDaRegiao: arquivo.regionProgress,
    regioesAbertas: arquivo.regionsOpen,
    regioes: arquivo.regions && regioesDoArquivo(arquivo.regions),
    missaoMarcada: arquivo.trackedMission,
    capitulosPagos: arquivo.chaptersPaid,
    objetivos:
      arquivo.chapterSteps &&
      Object.fromEntries(
        Object.entries(arquivo.chapterSteps).map(([id, { done: prontos, paid: pago }]) => [
          id,
          { prontos, pago },
        ]),
      ),
  });
