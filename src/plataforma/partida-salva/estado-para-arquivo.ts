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
import type { NumerosDaCorrida } from '#regras/conquistas/resumo-da-partida';
import type { EstadoDasFerramentas } from '#regras/ferramentas/comum/posse-e-troca';
import type { CargaDoRastelo } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { PoseDoJogador } from '#regras/jogador/jogador';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDaArea } from '#regras/lixo/areas/areas';
import type { Retrato } from '#regras/partida/partida-salva';
import type { EstadoDaReabertura, EstadoDoPedido } from '#regras/reabertura/reabertura';
import type { RegiaoSalva } from '#regras/regioes/guardar-regioes';

const jogadorParaArquivo = (estado: PoseDoJogador): JogadorNoArquivo =>
  semAusentes<JogadorNoArquivo>({
    x: estado.x,
    y: estado.y,
    z: estado.z,
    yaw: estado.giro,
    pitch: estado.inclinacao,
  });

const carrinhoParaArquivo = (estado: NonNullable<Retrato['carrinho']>): CarrinhoNoArquivo =>
  semAusentes<CarrinhoNoArquivo>({
    x: estado.x,
    z: estado.z,
    yaw: estado.giro,
    load: estado.carga,
  });

const ferramentasParaArquivo = (estado: EstadoDasFerramentas): FerramentasNoArquivo =>
  semAusentes<FerramentasNoArquivo>({
    levels: estado.niveis,
    held: estado.segurado,
  });

const numerosParaArquivo = (estado: NumerosDaCorrida): NumerosNoArquivo =>
  semAusentes<NumerosNoArquivo>({
    sales: estado.vendas,
    layerEndSeconds: estado.fimDaAreaEmSegundos,
    walkedMeters: estado.metrosAndados,
    areaSeconds: estado.areaEmSegundos,
    activitySeconds: estado.atividadeEmSegundos,
  });

const pedidoParaArquivo = (estado: EstadoDoPedido): PedidoNoArquivo =>
  semAusentes<PedidoNoArquivo>({
    stage: estado.etapa,
    rule: estado.regra,
    giver: estado.mandante,
    targetIndex: estado.indiceDoAlvo,
    spotX: estado.xDoPonto,
    spotZ: estado.zDoPonto,
    progress: estado.progresso,
    prizeDollars: estado.premioEmDinheiro,
    acceptedAtSeconds: estado.aceitoEmSegundos,
    nextOfferSeconds: estado.proximaOfertaEmSegundos,
    lastRule: estado.ultimaRegra,
    seen: estado.visto,
    picked: estado.escolhido,
  });

const reaberturaParaArquivo = (estado: EstadoDaReabertura): ReaberturaNoArquivo =>
  semAusentes<ReaberturaNoArquivo>({
    repaired: estado.consertado,
    shopOpen: estado.shopOpen,
    shopPlanks: estado.tabuasDaLoja,
    shopPaid: estado.lojaPaga,
    rentSeconds: estado.aluguelEmSegundos,
    holdKind: estado.tipoDaSegurada,
    holdIndex: estado.indiceDaSegurada,
    holdSeconds: estado.seguradaEmSegundos,
    held: estado.segurado,
    request: estado.pedido && pedidoParaArquivo(estado.pedido),
    requestsDone: estado.pedidosProntos,
    dogFound: estado.cachorroAchado,
    incomeRate: estado.taxaDaRenda,
    lastMoney: estado.ultimoDinheiro,
    compost: estado.adubo,
    coinsFound: estado.moedasAchadas,
    coinsAnnounced: estado.moedasAnunciadas,
    partySeconds: estado.festaEmSegundos,
    boneFound: estado.ossoAchado,
  });

const areaParaArquivo = (estado: EstadoDaArea): AreaNoArquivo =>
  semAusentes<AreaNoArquivo>({
    piecesLeft: estado.pecasRestantes,
    targetsLeft: estado.alvosRestantes,
    done: estado.done,
  });

const alvoParaArquivo = (estado: Alvo): AlvoNoArquivo =>
  semAusentes<AlvoNoArquivo>({
    index: estado.indice,
    kind: estado.tipo,
    area: estado.area,
    material: estado.material,
    model: estado.model,
    x: estado.x,
    y: estado.y,
    z: estado.z,
    rotationY: estado.rotationY,
    floats: estado.boias,
    upright: estado.emPe,
    piecesLeft: estado.pecasRestantes,
    pieces: estado.pecas,
    damage: estado.dano,
    wash: estado.lavagem,
  });

const regiaoParaArquivo = (estado: RegiaoSalva): RegiaoNoArquivo =>
  semAusentes<RegiaoNoArquivo>({
    areas: estado.areas?.map(areaParaArquivo),
    targets: estado.alvos?.map(alvoParaArquivo),
    sludge: estado.lodo,
    revival: estado.reabertura && reaberturaParaArquivo(estado.reabertura),
  });

const folhasParaArquivo = (estado: CargaDoRastelo): FolhasNoArquivo => ({ pieces: estado.pecas });

const regioesParaArquivo = (estado: NonNullable<Retrato['regioes']>): RegioesNoArquivo =>
  Object.fromEntries(Object.entries(estado).map(([id, regiao]) => [id, regiaoParaArquivo(regiao)]));

export const partidaParaArquivo = (estado: Retrato): PartidaNoArquivo =>
  semAusentes<PartidaNoArquivo>({
    seed: estado.semente,
    bigSwapped: estado.grandeTrocado,
    watered: estado.regado,
    mapVersion: estado.versaoDoMapa,
    targets: estado.alvos,
    moved: estado.moveu,
    sludge: estado.lodo,
    money: estado.dinheiro,
    levels: estado.niveis,
    tools: estado.ferramentas && ferramentasParaArquivo(estado.ferramentas),
    revival: estado.reabertura && reaberturaParaArquivo(estado.reabertura),
    backpack: estado.backpack,
    rakeLoad: estado.cargaDoRastelo && folhasParaArquivo(estado.cargaDoRastelo),
    cart: estado.carrinho && carrinhoParaArquivo(estado.carrinho),
    raresFound: estado.rarosAchados,
    finaleStage: estado.etapaDoFinal,
    stats: estado.numeros && numerosParaArquivo(estado.numeros),
    player: estado.jogador && jogadorParaArquivo(estado.jogador),
    playSeconds: estado.segundosJogados,
    done: estado.done,
    region: estado.regiao,
    regionProgress: estado.progressoDaRegiao,
    regionsOpen: estado.regioesAbertas,
    regions: estado.regioes && regioesParaArquivo(estado.regioes),
    trackedMission: estado.missaoMarcada,
    chaptersPaid: estado.capitulosPagos,
    chapterSteps:
      estado.objetivos &&
      Object.fromEntries(
        Object.entries(estado.objetivos).map(([id, capitulo]) => [
          id,
          { done: capitulo.prontos, paid: capitulo.pago },
        ]),
      ),
  });
