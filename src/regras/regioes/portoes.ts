// Os portões: quando abrem, quanto custam e qual está ao alcance.

import { PORTAIS_DA_PRACA, PORTAL } from '#configuracao/regioes/portoes';
import { type IdDaRegiao, pegarRegiao, REGIOES } from '#configuracao/regioes/regioes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Quantas áreas da região já estão prontas. Só a região atual tem estado vivo. */
export function areasProntas(estado: EstadoDoJogo, id: IdDaRegiao): number {
  if (id !== estado.regiao) return estado.progressoDaRegiao[id] ?? 0;
  return estado.areas.filter((area) => area.done).length;
}

/** A região está aberta quando a pessoa já pagou a abertura (a praça abre no começo). */
export function ehRegiaoAberta(estado: EstadoDoJogo, id: IdDaRegiao): boolean {
  return pegarRegiao(id).aberto === null || estado.regioesAbertas.includes(id);
}

export type EtapaDoPortao = 'locked' | 'need' | 'ready' | 'enter';

/**
 * Quanto o portão cobra agora. Com a região anterior toda limpa não há mais de onde ganhar: ele
 * fica com o que a pessoa tem, para ninguém ficar sem saída.
 */
export function precoDoPortao(estado: EstadoDoJogo, id: IdDaRegiao): number {
  const regra = pegarRegiao(id).aberto;
  if (!regra) return 0;
  const gasto = areasProntas(estado, regra.from) >= pegarRegiao(regra.from).quantidadeDeAreas;
  return gasto
    ? Math.min(regra.precoEmDinheiro, Math.floor(estado.dinheiro))
    : regra.precoEmDinheiro;
}

/** Em que pé está o portão: falta limpar, falta dinheiro, pode pagar ou já dá para entrar. */
export function etapaDoPortao(estado: EstadoDoJogo, id: IdDaRegiao): EtapaDoPortao {
  if (ehRegiaoAberta(estado, id)) return 'enter';
  const regra = pegarRegiao(id).aberto;
  if (!regra) return 'enter';
  if (areasProntas(estado, regra.from) < regra.areasProntas) return 'locked';
  return estado.dinheiro >= precoDoPortao(estado, id) ? 'ready' : 'need';
}

/** Quantas áreas faltam limpar para a região poder abrir. */
export function areasFaltando(estado: EstadoDoJogo, id: IdDaRegiao): number {
  const regra = pegarRegiao(id).aberto;
  return regra ? Math.max(0, regra.areasProntas - areasProntas(estado, regra.from)) : 0;
}

/** Paga a abertura. Só vale com o portão pronto; o dinheiro sai uma vez. */
export function abrirRegiao(
  estado: EstadoDoJogo,
  id: IdDaRegiao,
  eventos: EventoDoJogo[],
): boolean {
  if (etapaDoPortao(estado, id) !== 'ready') return false;
  estado.dinheiro -= precoDoPortao(estado, id);
  estado.regioesAbertas.push(id);
  eventos.push({ type: 'regiaoAberta', regiao: id });
  return true;
}

/** O portão ao alcance e para onde ele leva: na praça, os dois; fora dela, a volta. */
export function portalProximoDaqui(estado: EstadoDoJogo): IdDaRegiao | null {
  const { jogador } = estado;
  const perto = (x: number, z: number): boolean =>
    Math.hypot(jogador.x - x, jogador.z - z) <= PORTAL.alcanceEmMetros;
  if (estado.regiao === 'plaza') {
    return PORTAIS_DA_PRACA.find((portal) => perto(portal.x, portal.z))?.to ?? null;
  }
  const { gate: portao } = dadosDaRegiao(estado.regiao);
  if (portao === null) return null;
  return perto(portao.position[0], portao.position[2]) ? portao.to : null;
}

export const abrirRegioes = (estado: EstadoDoJogo): IdDaRegiao[] =>
  REGIOES.filter((regiao) => ehRegiaoAberta(estado, regiao.id)).map((regiao) => regiao.id);
