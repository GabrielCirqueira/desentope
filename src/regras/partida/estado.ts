import { MUNDO } from '#configuracao/agua/agua-na-tela';
import type { NiveisDaMelhoria } from '#configuracao/comercio/melhorias';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import type { IdDoRaro } from '#configuracao/raros/raros';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarVenda, type EstadoDaVenda } from '#regras/comercio/venda';
import { criarNumerosDaCorrida, type NumerosDaCorrida } from '#regras/conquistas/resumo-da-partida';
import { criarCarrinho, type EstadoDoCarrinho } from '#regras/feira/carrinho';
import { criarGesto, type EstadoDoGesto } from '#regras/ferramentas/comum/gestos';
import {
  criarFerramentas,
  type EstadoDasFerramentas,
} from '#regras/ferramentas/comum/posse-e-troca';
import { criarGancho, type EstadoDoGancho } from '#regras/ferramentas/gancho/gancho';
import { criarJato, type EstadoDoJato } from '#regras/ferramentas/mangueira/jato';
import { type CargaDoRastelo, criarCargaDoRastelo } from '#regras/ferramentas/rastelo/rastelo';
import type { Final } from '#regras/final/final';
import { criarPoseDoJogador, type PoseDoJogador } from '#regras/jogador/jogador';
import { criarMovimento, type MovimentoDoJogador } from '#regras/jogador/movimento';
import { type Alvo, criarAlvos } from '#regras/lixo/alvos/alvos';
import { criarAreas, type EstadoDaArea } from '#regras/lixo/areas/areas';
import { colocarAlvos } from '#regras/lixo/espalhamento/espalhar';
import { criarFerramentaDoChao, type EstadoDaFerramentaDoChao } from '#regras/lodo/escovao';
import { criarLodo, type Lodo } from '#regras/lodo/lodo';
import { criarBichos, type EstadoDosBichos } from '#regras/moradores/bichos';
import { trocarGrandeRepetido } from '#regras/objetos-grandes/troca-de-repetidos';
import { criarBrinquedos, type EstadoDosBrinquedos } from '#regras/parque/brinquedos';
import { criarRega, type EstadoDaRega } from '#regras/parque/rega';
import type { EstadoDaNovidade } from '#regras/pedidos/novidades';
import { criarReabertura, type EstadoDaReabertura } from '#regras/reabertura/reabertura';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import type { LugarDaRegiao } from '#regras/regioes/regioes';

/** Coisas que a pessoa já fez pela primeira vez, para as dicas não voltarem. */
export type MarcaPronta =
  'wipe' | 'pull' | 'sell' | 'buy' | 'collection' | 'run' | 'pile' | 'big' | 'drain';

export interface EstadoDoJogo {
  semente: number;
  /** Quantas camadas esta partida tem. */
  quantidadeDeAreas: number;
  indiceDaArea: number;
  pecasRestantes: number;
  /** Dano já feito na peça da vez. */
  dano: number;
  esperaDaPuxadaEmSegundos: number;
  dinheiro: number;
  niveis: NiveisDaMelhoria;
  /** Peças na mochila, por camada. */
  backpack: number[];
  terminado: boolean;
  finale: Final;
  numeros: NumerosDaCorrida;
  /** Raros já coletados. Os que esperam coleta saem da semente e das peças tiradas. */
  rarosAchados: IdDoRaro[];
  /** Raros que já foram avisados como aparecidos. Não vai para o arquivo: ao abrir, avisa de novo. */
  rarosAnunciados: IdDoRaro[];
  /** Tempo jogado, parado quando a partida acaba. */
  segundosJogados: number;
  /** O que já foi feito pela primeira vez. */
  done: Record<MarcaPronta, boolean>;
  /** A fila das novidades do começo; não vai para o salvamento. */
  novidade: EstadoDaNovidade;
  /** Altura da água vista no jogo, que persegue a calculada. */
  waterMeters: number;
  /** As 8 áreas e os alvos da praça. Convivem com as camadas antigas até o tópico 47. */
  areas: EstadoDaArea[];
  alvos: Alvo[];
  /** O concreto já nasce livre: partida antiga em que a pessoa tinha mexido nele. */
  travaErguida: boolean;
  /** Um monte ou objeto grande na mira, mas longe demais; -1 se não há. */
  alvoLonge: number;
  /** O lodo que cobre a praça. */
  lodo: Lodo;
  /** A ferramenta de chão. */
  ferramentaDoChao: EstadoDaFerramentaDoChao;
  /** A venda em andamento: segurar E na caçamba. */
  venda: EstadoDaVenda;
  /** O carrinho da feira (lote 10): o arquivo salvo guarda o lugar e o que ele leva. */
  carrinho: EstadoDoCarrinho;
  /** O que cada gesto de ferramenta guarda (pá cheia, sequência do pegador). */
  gesto: EstadoDoGesto;
  /** O gancho no ar, preso ou voltando. */
  hook: EstadoDoGancho;
  /** O jato da mangueira. */
  jato: EstadoDoJato;
  /** As folhas presas no rastelo, até soltar o botão. */
  cargaDoRastelo: CargaDoRastelo;
  /** As ferramentas de gari: as compradas e a da mão. Ainda não vão para o arquivo salvo (tópico 146). */
  ferramentas: EstadoDasFerramentas;
  /** Consertos, lojas, chamados e moradores (lote 9). */
  reabertura: EstadoDaReabertura;
  /** Em que região a pessoa está (lote 10). Só a praça é jogável por enquanto. */
  regiao: IdDaRegiao;
  /** Áreas prontas das regiões que não estão carregadas; a atual lê de `areas`. */
  progressoDaRegiao: Partial<Record<IdDaRegiao, number>>;
  /** O final foi o "Cidade 100%": tudo consertado nas três regiões. */
  cidadePerfeita: boolean;
  brinquedos: EstadoDosBrinquedos;
  bichos: EstadoDosBichos;
  rega: EstadoDaRega;
  /** As regiões que a pessoa já pagou para abrir; a praça nunca está aqui. */
  regioesAbertas: IdDaRegiao[];
  /** As regiões que não estão carregadas, com o que é de cada uma (tópico 184). */
  lugaresDaRegiao: Partial<Record<IdDaRegiao, LugarDaRegiao>>;
  /** Há quanto tempo a mira está no alvo de agora. */
  miraEmSegundos: number;
  /** O alvo que a mira escolheu, ou -1. */
  alvoDaMira: number;
  jogador: PoseDoJogador;
  /** O Shift estava segurado e a pessoa andou neste passo. Só o desenho lê: abre o campo de visão. */
  correndo: boolean;
  /** Posição no passo anterior, para o desenho suavizar. */
  jogadorAnterior: PoseDoJogador;
  /** A praça desta partida nasceu sem objeto grande repetido três vezes. Partida antiga, não. */
  grandeTrocado?: boolean;
  /** Velocidade, pulo e deslize: muda a cada passo e não é salvo. */
  movimento: MovimentoDoJogador;
}

/** Os alvos onde a semente os põe, antes de qualquer jogada. */
export function criarAlvosColocados(semente: number): Alvo[] {
  const alvos = criarAlvos(dadosDaRegiao('plaza'));
  colocarAlvos(dadosDaRegiao('plaza'), alvos, semente);
  return alvos;
}

export function criarEstadoInicial(
  semente: number,
  quantidadeDeAreas: number = MATERIAIS.length,
): EstadoDoJogo {
  const alvos = criarAlvosColocados(semente);
  trocarGrandeRepetido(alvos);
  return {
    grandeTrocado: true,
    semente,
    quantidadeDeAreas,
    indiceDaArea: 0,
    pecasRestantes: MATERIAIS[0].pecas,
    dano: 0,
    esperaDaPuxadaEmSegundos: 0,
    dinheiro: 0,
    niveis: { size: 0, strength: 0, speed: 0, backpack: 0 },
    backpack: MATERIAIS.map(() => 0),
    terminado: false,
    rarosAchados: [],
    rarosAnunciados: [],
    finale: { etapa: 'none', segundos: 0 },
    numeros: criarNumerosDaCorrida(),
    segundosJogados: 0,
    novidade: { quantidade: 0, instanteEmSegundos: 0 },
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
    waterMeters: MUNDO.aguaInicialEmMetros,
    areas: criarAreas(dadosDaRegiao('plaza'), alvos),
    alvos,
    lodo: criarLodo(dadosDaRegiao('plaza'), alvos),
    ferramentaDoChao: criarFerramentaDoChao(),
    venda: criarVenda(),
    carrinho: criarCarrinho(MATERIAIS.length),
    gesto: criarGesto(),
    hook: criarGancho(),
    jato: criarJato(),
    cargaDoRastelo: criarCargaDoRastelo(),
    ferramentas: criarFerramentas(),
    reabertura: criarReabertura(dadosDaRegiao('plaza')),
    regiao: 'plaza',
    progressoDaRegiao: {},
    cidadePerfeita: false,
    brinquedos: criarBrinquedos(),
    bichos: criarBichos(),
    rega: criarRega(),
    regioesAbertas: [],
    lugaresDaRegiao: {},
    miraEmSegundos: 0,
    alvoDaMira: -1,
    alvoLonge: -1,
    travaErguida: false,
    jogador: criarPoseDoJogador(),
    correndo: false,
    jogadorAnterior: criarPoseDoJogador(),
    movimento: criarMovimento(),
  };
}

/**
 * O final do bueiro está acontecendo (tampão ou redemoinho)? Depois dele (`done`) o jogo segue nas
 * outras regiões, então só nestas duas etapas se para de puxar, mirar e limpar.
 */
export function finalOcupado(estado: EstadoDoJogo): boolean {
  return estado.finale.etapa === 'plug' || estado.finale.etapa === 'draining';
}
