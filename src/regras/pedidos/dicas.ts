// As dicas do começo: qual mostrar agora.
import { IDS_DA_MELHORIA } from '#configuracao/comercio/melhorias';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import { podeComprar } from '#regras/comercio/melhorias';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { podePularFinal } from '#regras/final/final';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { pegarEspacoLivre, pegarQuantidadeDeMochilas } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { EstadoDaNovidade } from '#regras/pedidos/novidades';
import { novidadeFresca } from '#regras/pedidos/novidades';
import { pegarDicaDaReabertura } from '#regras/reabertura/o-que-mostrar-na-mira';

/** Coisas que a pessoa já fez pela primeira vez, para as dicas não voltarem. */
export type MarcaPronta =
  'wipe' | 'pull' | 'sell' | 'buy' | 'collection' | 'run' | 'pile' | 'big' | 'drain';

/** O que a pessoa já fez uma vez e a fila das novidades. Parte do estado do jogo. */
export interface ParteDasDicas {
  /** O que já foi feito pela primeira vez. */
  done: Record<MarcaPronta, boolean>;
  /** A fila das novidades do começo; não vai para o salvamento. */
  novidade: EstadoDaNovidade;
}

export type Dica =
  | 'wipe'
  | 'run'
  | 'pile'
  | 'sell'
  | 'buy'
  | 'big'
  | 'drain'
  | 'collection'
  | 'repair'
  | 'shop'
  | 'rake'
  | 'cida'
  | 'hook'
  | 'area';
export type Convite = 'sell' | 'shop' | 'collection' | 'plug' | 'skip';

/** O que cada tipo de alvo ensina na primeira vez que se usa. */
const APRENDIDO_POR: Partial<Record<TipoDoAlvo, 'pile' | 'big' | 'drain'>> = {
  pile: 'pile',
  big: 'big',
  drain: 'drain',
};

/** Marca o que já foi feito pela primeira vez, para a dica não voltar. */
export function lembrarAcoes(estado: EstadoDoJogo, eventos: readonly EventoDoJogo[]): void {
  if (estado.correndo) estado.done.run = true;
  if (estado.ferramentaDoChao.tirado > 0) estado.done.wipe = true;
  for (const evento of eventos) {
    if (evento.type === 'pecaTirada') estado.done.pull = true;
    if (evento.type === 'vendido') estado.done.sell = true;
    if (evento.type === 'melhoriaComprada') estado.done.buy = true;
    if (evento.type !== 'alvoAtingido') continue;
    const tipo = estado.alvos[evento.alvo]?.tipo;
    const aprendido = tipo ? APRENDIDO_POR[tipo] : undefined;
    if (aprendido) estado.done[aprendido] = true;
  }
}

/**
 * A dica de um alvo por perto que a pessoa ainda não sabe usar. Na mira quem fala é a ação,
 * então a dica some.
 */
function dicaProximoDaqui(estado: EstadoDoJogo): Dica | null {
  const { jogador, alvos, done: pronto } = estado;
  for (const alvo of alvos) {
    const marca = APRENDIDO_POR[alvo.tipo];
    if (!marca || pronto[marca] || alvo.pecasRestantes === 0) continue;
    const metros = Math.hypot(alvo.x - jogador.x, alvo.z - jogador.z);
    if (metros > MIRA.alcanceEmMetros * MIRA.parteDoAlcanceDaDica) continue;
    return alvos[estado.alvoDaMira]?.tipo === alvo.tipo ? null : marca;
  }
  return null;
}

/** Loja e conserto: a tecla E só vale de perto, então a dica também. */
function dicaDaReabertura(estado: EstadoDoJogo): Dica | null {
  const { reabertura } = estado;
  const naMira = pegarDicaDaReabertura(estado);
  if (naMira.tipo === 'shop' && naMira.etapa === 'ready' && !reabertura.shopOpen.some(Boolean))
    return 'shop';
  if (naMira.tipo === 'repair' && naMira.etapa === 'ready' && !reabertura.consertado.some(Boolean))
    return 'repair';
  return null;
}

/** As novidades que não têm uma lição própria acima. */
function dicaDaNovidade(estado: EstadoDoJogo): Dica | null {
  const fresco = novidadeFresca(estado);
  return fresco === 'rake' || fresco === 'cida' || fresco === 'hook' || fresco === 'area'
    ? fresco
    : null;
}

const podeComprarAlgo = (estado: EstadoDoJogo): boolean =>
  IDS_DA_MELHORIA.some((id) => podeComprar(estado, id));

/**
 * Uma dica por vez, na ordem em que se aprende: segurar e andar, correr, tirar do monte, vender,
 * comprar, arrancar, lavar, desentupir. Cada uma aparece só quando a situação acontece e some
 * depois de feita. `calada`: a que já ficou o seu tempo na tela dá a vez para a próxima.
 */
export function pegarDicaAtiva(
  estado: EstadoDoJogo,
  calada: (dica: Dica) => boolean = () => false,
): Dica | null {
  const { done: pronto } = estado;
  const vale = (dica: Dica | null, situacao: boolean): boolean =>
    dica !== null && situacao && !calada(dica);
  if (vale('wipe', !pronto.wipe)) return 'wipe';
  if (vale('run', pronto.wipe && !pronto.run)) return 'run';
  const proximoDaqui = dicaProximoDaqui(estado);
  if (vale('pile', proximoDaqui === 'pile')) return 'pile';
  const cheio = pegarEspacoLivre(estado, pegarNumerosDe(estado).capacidade) === 0;
  if (vale('sell', !pronto.sell && cheio)) return 'sell';
  if (vale('buy', !pronto.buy && pronto.sell && podeComprarAlgo(estado))) return 'buy';
  if (vale(proximoDaqui, true)) return proximoDaqui;
  if (vale('collection', !pronto.collection && estado.rarosAchados.length > 0)) return 'collection';
  const novidade = dicaDaNovidade(estado);
  if (vale(novidade, true)) return novidade;
  const reabertura = dicaDaReabertura(estado);
  return vale(reabertura, true) ? reabertura : null;
}

/** O que a tecla de interagir faria agora. */
export function pegarConvite(estado: EstadoDoJogo): Convite | null {
  if (estado.finale.etapa === 'plug') return 'plug';
  if (podePularFinal(estado)) return 'skip';
  const proximoDaqui = pegarInteracaoProximoDaqui(estado);
  if (proximoDaqui === 'dumpster') return pegarQuantidadeDeMochilas(estado) > 0 ? 'sell' : null;
  if (proximoDaqui === 'shelf') return 'collection';
  return proximoDaqui;
}
