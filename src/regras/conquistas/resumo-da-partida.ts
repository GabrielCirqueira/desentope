// O que se conta durante a partida, para o resumo e as conquistas.
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { IDS_DA_ATIVIDADE, type IdDaAtividade } from '#configuracao/lixo/tipos-de-alvo';
import { LODO } from '#configuracao/lodo/lodo';
import { areaNoPonto } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface NumerosDaCorrida {
  /** Viagens à coleta que venderam alguma coisa. */
  vendas: number;
  /** Tempo jogado quando cada área acabou. */
  fimDaAreaEmSegundos: number[];
  /** Metros andados pela pessoa. */
  metrosAndados: number;
  /** Segundos que a pessoa passou dentro de cada área. */
  areaEmSegundos: number[];
  /** Segundos usando cada tipo de alvo, e varrendo. */
  atividadeEmSegundos: Record<IdDaAtividade, number>;
}

export function criarNumerosDaCorrida(): NumerosDaCorrida {
  return {
    vendas: 0,
    fimDaAreaEmSegundos: [],
    metrosAndados: 0,
    areaEmSegundos: AREAS.map(() => 0),
    atividadeEmSegundos: Object.fromEntries(IDS_DA_ATIVIDADE.map((id) => [id, 0])) as Record<
      IdDaAtividade,
      number
    >,
  };
}

export function registrarCorrida(estado: EstadoDoJogo, eventos: readonly EventoDoJogo[]): void {
  for (const evento of eventos) {
    if (evento.type === 'vendido') estado.numeros.vendas += 1;
    if (evento.type === 'areaEsvaziada')
      estado.numeros.fimDaAreaEmSegundos.push(estado.segundosJogados);
  }
}

/** Anda e fica: soma os metros e o tempo na área em que a pessoa está. */
export function registrarMovimento(estado: EstadoDoJogo, dtEmSegundos: number): void {
  if (estado.terminado) return;
  const { jogador, jogadorAnterior, numeros } = estado;
  numeros.metrosAndados += Math.hypot(jogador.x - jogadorAnterior.x, jogador.z - jogadorAnterior.z);
  const area = areaNoPonto(dadosDe(estado), jogador.x, jogador.z);
  if (area >= 0) numeros.areaEmSegundos[area] = (numeros.areaEmSegundos[area] ?? 0) + dtEmSegundos;
}

/** O que a pessoa fazia neste passo: limpar o chão, ou puxar o alvo mirado. */
export function registrarAtividade(
  estado: EstadoDoJogo,
  segurado: boolean,
  dtEmSegundos: number,
): void {
  if (estado.terminado) return;
  const puxado = estado.alvos[estado.alvoDaMira]?.tipo;
  const tipo = estado.ferramentaDoChao.limpando ? 'dirt' : segurado ? puxado : undefined;
  if (tipo) estado.numeros.atividadeEmSegundos[tipo] += dtEmSegundos;
}

export interface ResumoDaCidade {
  segundos: number;
  /** Metros quadrados de lodo que saíram. */
  lodoEmMetrosQuadrados: number;
  pecas: number;
  pedidos: number;
  /** Moedas antigas achadas na feira e no parque. */
  moedas: number;
  raros: number;
}

/** O que a pessoa fez nas três regiões: a de agora e as guardadas. */
export function pegarResumoDaCidade(estado: EstadoDoJogo): ResumoDaCidade {
  const regioes = [estado, ...Object.values(estado.lugaresDaRegiao)];
  const celulaEmMetros = LODO.metros / LODO.tamanhoDaGrade;
  let casas = 0;
  let pecas = 0;
  let pedidos = 0;
  let moedas = 0;
  for (const regiao of regioes) {
    const { total, restante } = regiao.lodo;
    for (const [zona, quantia] of total.entries())
      casas += (quantia - (restante[zona] ?? 0)) / LODO.full;
    for (const alvo of regiao.alvos) pecas += alvo.pecas - alvo.pecasRestantes;
    pedidos += regiao.reabertura.pedidosProntos;
    moedas += regiao.reabertura.moedasAchadas?.filter(Boolean).length ?? 0;
  }
  return {
    segundos: estado.segundosJogados,
    lodoEmMetrosQuadrados: Math.round(casas * celulaEmMetros * celulaEmMetros),
    pecas,
    pedidos,
    moedas,
    raros: estado.rarosAchados.length,
  };
}
