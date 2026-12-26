// Quando cada conquista é cumprida.
import { IDS_DA_MELHORIA } from '#configuracao/comercio/melhorias';
import {
  CONQUISTAS,
  type CodigoDaConquista,
  type Condicao,
} from '#configuracao/conquistas/conquistas';
import { FERRAMENTAS_DO_CHAO, type TipoDaFerramentaDoChao } from '#configuracao/lodo/escovoes';
import { RAROS } from '#configuracao/raros/raros';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { limiteDaPraca } from '#regras/comercio/melhorias';
import { ehAreaLimpa, pegarAreaEmPorcentagem } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarPecasDaPartida, pegarPecasDoTotal } from '#regras/partida/progresso';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Que acontecimento pode cumprir cada tipo de conquista. */
const GATILHOS: Record<Condicao['tipo'], EventoDoJogo['type']> = {
  pieces: 'pecaTirada',
  layer: 'areaEsvaziada',
  tool: 'melhoriaComprada',
  allRares: 'raroColetado',
  maxUpgrade: 'melhoriaComprada',
  fastFinish: 'finalAcabou',
  repairs: 'consertoPronto',
  shops: 'lojaAberta',
  dog: 'cachorroEncontrado',
  requests: 'pedidoCumprido',
  toys: 'brinquedoUsado',
  stalls: 'consertoPronto',
  plants: 'consertoPronto',
  regionOpen: 'regiaoAberta',
  cityClean: 'cidadeLimpa',
};

/** Quantas barracas (ou plantas) já estão montadas numa região, esteja a pessoa nela ou não. */
function colocadoEm(estado: EstadoDoJogo, regiao: IdDaRegiao, plantas: boolean): number {
  const reabertura =
    regiao === estado.regiao ? estado.reabertura : estado.lugaresDaRegiao[regiao]?.reabertura;
  if (!reabertura) return 0;
  return dadosDaRegiao(regiao).consertos.filter(
    (regra, indice) =>
      regra.montar === true && (regra.plant === true) === plantas && reabertura.consertado[indice],
  ).length;
}

/** A ordem das áreas é livre: vale a área limpa, não o número da que está em foco. */
function ehCamadaLimpa(estado: EstadoDoJogo, number: number): boolean {
  return ehAreaLimpa(estado, number - 1);
}

/** O primeiro nível de Tamanho que dá aquela ferramenta. */
function nivelDaFerramenta(tipo: TipoDaFerramentaDoChao): number {
  return FERRAMENTAS_DO_CHAO.findIndex((ferramenta) => ferramenta.tipo === tipo);
}

function estaCumprido(condicao: Condicao, estado: EstadoDoJogo): boolean {
  switch (condicao.tipo) {
    case 'pieces':
      return pegarPecasDoTotal() - pegarPecasDaPartida(estado) >= condicao.quantidade;
    case 'layer':
      return ehCamadaLimpa(estado, condicao.number);
    case 'tool':
      return estado.niveis.size >= nivelDaFerramenta(condicao.ferramenta);
    case 'allRares':
      return estado.rarosAchados.length === RAROS.length;
    case 'maxUpgrade':
      return IDS_DA_MELHORIA.some((id) => estado.niveis[id] >= limiteDaPraca(id));
    case 'fastFinish':
      return estado.terminado && estado.segundosJogados < condicao.sobEmSegundos;
    case 'repairs':
      return estado.reabertura.consertado.filter(Boolean).length >= condicao.quantidade;
    case 'shops':
      return estado.reabertura.shopOpen.filter(Boolean).length >= condicao.quantidade;
    case 'dog':
      return estado.reabertura.cachorroAchado;
    case 'requests':
      return estado.reabertura.pedidosProntos >= condicao.quantidade;
    case 'toys':
      return estado.brinquedos.usado.length >= condicao.quantidade;
    case 'stalls':
      return colocadoEm(estado, 'market', false) >= condicao.quantidade;
    case 'plants':
      return colocadoEm(estado, 'park', true) >= condicao.quantidade;
    case 'regionOpen':
      return estado.regioesAbertas.includes(condicao.regiao);
    case 'cityClean':
      return estado.terminado && (!condicao.perfeito || estado.cidadePerfeita);
  }
}

/**
 * As conquistas novas. Com `events`, só olha o que eles podem ter mudado; sem eles,
 * confere tudo, ao abrir uma partida.
 */
export function acharConquistas(
  estado: EstadoDoJogo,
  liberado: ReadonlySet<string>,
  eventos?: readonly EventoDoJogo[],
): CodigoDaConquista[] {
  return CONQUISTAS.filter(
    ({ codigo, condicao }) =>
      !liberado.has(codigo) &&
      (!eventos || eventos.some((evento) => evento.type === GATILHOS[condicao.tipo])) &&
      estaCumprido(condicao, estado),
  ).map(({ codigo }) => codigo);
}

/** Quanto já se andou até cada conquista, de 0 a 1. */
export function pegarParteDaConquista(condicao: Condicao, estado: EstadoDoJogo): number {
  const parte = (valor: number, total: number) => Math.min(1, valor / total);
  switch (condicao.tipo) {
    case 'pieces':
      return parte(pegarPecasDoTotal() - pegarPecasDaPartida(estado), condicao.quantidade);
    case 'layer':
      return pegarAreaEmPorcentagem(estado, condicao.number - 1) / 100;
    case 'tool':
      return parte(estado.niveis.size, nivelDaFerramenta(condicao.ferramenta));
    case 'allRares':
      return parte(estado.rarosAchados.length, RAROS.length);
    case 'maxUpgrade':
      return Math.max(...IDS_DA_MELHORIA.map((id) => estado.niveis[id] / limiteDaPraca(id)));
    case 'fastFinish':
      return 0;
    case 'repairs':
      return parte(estado.reabertura.consertado.filter(Boolean).length, condicao.quantidade);
    case 'shops':
      return parte(estado.reabertura.shopOpen.filter(Boolean).length, condicao.quantidade);
    case 'dog':
      return estado.reabertura.cachorroAchado ? 1 : 0;
    case 'requests':
      return parte(estado.reabertura.pedidosProntos, condicao.quantidade);
    case 'toys':
      return parte(estado.brinquedos.usado.length, condicao.quantidade);
    case 'stalls':
      return parte(colocadoEm(estado, 'market', false), condicao.quantidade);
    case 'plants':
      return parte(colocadoEm(estado, 'park', true), condicao.quantidade);
    case 'regionOpen':
      return estado.regioesAbertas.includes(condicao.regiao) ? 1 : 0;
    case 'cityClean':
      return estado.terminado && (!condicao.perfeito || estado.cidadePerfeita) ? 1 : 0;
  }
}
