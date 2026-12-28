// Os portões: quando abrem, quanto custam e qual está ao alcance.

import { PORTAIS_DA_PRACA, PORTAL } from '#configuracao/regioes/portoes';
import { type IdDaRegiao, pegarRegiao } from '#configuracao/regioes/regioes';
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

/** O bueiro da praça abriu: a Feira é o prêmio, de graça para quem ainda não pagou. */
const ehPremio = ({ finale: final }: EstadoDoJogo, id: IdDaRegiao): boolean =>
  id === 'market' && final.etapa === 'done';

const ninguemFoi = (estado: EstadoDoJogo, id: IdDaRegiao): boolean =>
  estado.regiao !== id && estado.lugaresDaRegiao[id] === undefined;

/** A região a que se vai agora: a seguinte à que já está toda limpa e ninguém visitou. */
export function regiaoDaVez(estado: EstadoDoJogo): IdDaRegiao | null {
  if (ninguemFoi(estado, 'market')) return ehPremio(estado, 'market') ? 'market' : null;
  const feiraPronta = areasProntas(estado, 'market') >= pegarRegiao('market').quantidadeDeAreas;
  return feiraPronta && ninguemFoi(estado, 'park') ? 'park' : null;
}

export type EtapaDoPortao = 'locked' | 'need' | 'ready' | 'enter';

/**
 * Quanto o portão cobra agora. Com a região anterior toda limpa não há mais de onde ganhar: ele
 * fica com o que a pessoa tem, para ninguém ficar sem saída.
 */
export function precoDoPortao(estado: EstadoDoJogo, id: IdDaRegiao): number {
  const regra = pegarRegiao(id).aberto;
  if (!regra || ehPremio(estado, id)) return 0;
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

/** Leva a pessoa para diante do portão; se já pode abrir, ele abre à vista dela. */
export function levarAoPortao(estado: EstadoDoJogo, id: IdDaRegiao, eventos: EventoDoJogo[]): void {
  const portal = PORTAIS_DA_PRACA.find((lugar) => lugar.to === id);
  if (!portal || estado.regiao !== 'plaza') return;
  const seno = Math.sin(portal.rotationY);
  const cosseno = Math.cos(portal.rotationY);
  const x = portal.x - seno * PORTAL.verAbrirEmMetros;
  const z = portal.z - cosseno * PORTAL.verAbrirEmMetros;
  const y = dadosDaRegiao('plaza').terreno.alturaEm(x, z) ?? estado.jogador.y;
  // A pessoa olha para (-seno, -cosseno) do giro: de frente para a grade.
  Object.assign(estado.jogador, { x, y, z, giro: portal.rotationY + Math.PI, inclinacao: 0 });
  estado.jogadorAnterior = { ...estado.jogador };
  abrirRegiao(estado, id, eventos);
}

/** A pessoa está olhando para o ponto. */
function olhaPara({ jogador }: EstadoDoJogo, x: number, z: number): boolean {
  const longe = Math.hypot(x - jogador.x, z - jogador.z);
  if (longe < 0.1) return true;
  const frente =
    -Math.sin(jogador.giro) * (x - jogador.x) - Math.cos(jogador.giro) * (z - jogador.z);
  return frente / longe >= PORTAL.olharParaGrade;
}

/** O portão ao alcance e para onde ele leva: na praça, os dois; fora dela, a volta. */
export function portalProximoDaqui(estado: EstadoDoJogo): IdDaRegiao | null {
  const { jogador } = estado;
  const perto = (x: number, z: number, metros: number = PORTAL.alcanceEmMetros): boolean =>
    Math.hypot(jogador.x - x, jogador.z - z) <= metros;
  if (estado.regiao === 'plaza') {
    return PORTAIS_DA_PRACA.find((portal) => perto(portal.x, portal.z))?.to ?? null;
  }
  const { gate: portao } = dadosDaRegiao(estado.regiao);
  if (portao === null) return null;
  const [x, , z] = portao.position;
  return perto(x, z, PORTAL.voltaEmMetros) && olhaPara(estado, x, z) ? portao.to : null;
}
