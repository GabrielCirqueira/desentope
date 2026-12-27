// Onde está a sujeira que falta numa área quase limpa, e quanto é.

import { RESTO } from '#configuracao/lixo/resto-da-area';
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import { LODO } from '#configuracao/lodo/lodo';
import { raloDe } from '#regras/agua/ralos';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { terminarAlvo } from '#regras/lixo/alvos/terminar-alvo';
import { pagarInteiro } from '#regras/lixo/alvos/tirar-pecas';
import { ehAlcancavel } from '#regras/lixo/espalhamento/lugares';
import { limpoAutomaticoEm } from '#regras/lodo/apagar-lodo';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarItensDoRaroVisivel } from '#regras/raros/raros';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O que a seta aponta: um alvo da lista, um raro à espera ou a lama. */
export type TipoDoResto = TipoDoAlvo | 'raro' | 'lama';

export interface PontoDoResto {
  tipo: TipoDoResto;
  x: number;
  y: number;
  z: number;
}

export interface EstadoDoResto {
  /** A área mostrada, ou -1. */
  area: number;
  ponto: PontoDoResto | null;
  /** Quantos faltam de cada tipo; do lixo solto, as peças. A lama conta 1 enquanto faltar. */
  faltam: Record<TipoDoResto, number>;
  procurarEmSegundos: number;
}

/** Parte do estado do jogo. Não vai para o arquivo. */
export interface ParteDoResto {
  resto: EstadoDoResto;
}

const nada = (): EstadoDoResto['faltam'] => ({
  loose: 0,
  pile: 0,
  big: 0,
  dirt: 0,
  drain: 0,
  raro: 0,
  lama: 0,
});

export const criarResto = (): EstadoDoResto => ({
  area: -1,
  ponto: null,
  faltam: nada(),
  procurarEmSegundos: 0,
});

/** De 0 a 100, sem contar o ralo: em algumas áreas só ele já passa de 5% das peças. */
export function limpoSemRalo(estado: EstadoDoJogo, area: number): number {
  const { totaisDaArea, areas } = dadosDe(estado);
  const total = (totaisDaArea[area] ?? 0) - (areas[area]?.pecasPorRalo ?? 0);
  const doRalo = raloDe(estado, area)?.pecasRestantes ?? 0;
  const faltam = (estado.areas[area]?.pecasRestantes ?? 0) - doRalo;
  return (1 - faltam / Math.max(1, total)) * 100;
}

const quaseLimpa = (estado: EstadoDoJogo, area: number): boolean =>
  estado.areas[area]?.done === false && limpoSemRalo(estado, area) >= RESTO.mostrarEmPorcentagem;

/** A área em que a pessoa está; se ela não está quase limpa, a do capítulo do cartão. */
function escolherArea(estado: EstadoDoJogo): number {
  const { aqui, principal } = estado.missoes;
  for (const missao of [aqui, principal]) {
    if (missao?.tipo !== 'chapter' || missao.regiao !== estado.regiao) continue;
    if (quaseLimpa(estado, missao.indice)) return missao.indice;
  }
  return -1;
}

/** Um resto aonde ninguém chega conta como limpo, pago, e o jogo registra o defeito. */
function soltarSemAcesso(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  pagarInteiro(estado, alvo, eventos);
  terminarAlvo(estado, alvo, eventos);
  eventos.push({ type: 'restoSemAcesso', alvo: alvo.indice, x: alvo.x, z: alvo.z });
}

function listarRestos(estado: EstadoDoJogo, area: number, eventos: EventoDoJogo[]): PontoDoResto[] {
  const { faltam } = estado.resto;
  const restos: PontoDoResto[] = [];
  let ralo: Alvo | null = null;
  for (const alvo of estado.alvos) {
    if (alvo.area !== area || alvo.pecasRestantes <= 0) continue;
    if (!ehAlcancavel(dadosDe(estado), alvo)) {
      soltarSemAcesso(estado, alvo, eventos);
      continue;
    }
    faltam[alvo.tipo] += alvo.tipo === 'loose' ? alvo.pecasRestantes : 1;
    if (alvo.tipo === 'drain') ralo = alvo;
    else restos.push(alvo);
  }
  const raros = pegarItensDoRaroVisivel(estado).filter((item) => item.area === area);
  faltam.raro = raros.length;
  for (const { alvo } of raros) restos.push({ tipo: 'raro', x: alvo.x, y: alvo.y, z: alvo.z });
  // O ralo é o último passo do capítulo.
  return restos.length > 0 || !ralo ? restos : [ralo];
}

/** A casa suja mais perto da pessoa. */
function acharLama(estado: EstadoDoJogo, area: number): PontoDoResto | null {
  const { lodo, jogador } = estado;
  let melhor = -1;
  let menor = Number.POSITIVE_INFINITY;
  for (let k = 0; k < lodo.casas.length; k++) {
    if (lodo.casas[k] === 0 || lodo.zonas[k] !== area) continue;
    const dx = xDaCelula(k % LODO.tamanhoDaGrade) - jogador.x;
    const dz = zDaCelula(Math.floor(k / LODO.tamanhoDaGrade)) - jogador.z;
    const metros = dx * dx + dz * dz;
    if (metros >= menor) continue;
    menor = metros;
    melhor = k;
  }
  if (melhor < 0) return null;
  const x = xDaCelula(melhor % LODO.tamanhoDaGrade);
  const z = zDaCelula(Math.floor(melhor / LODO.tamanhoDaGrade));
  return { tipo: 'lama', x, y: dadosDe(estado).terreno.alturaEm(x, z) ?? 0, z };
}

/** O mais perto; o de antes continua, a não ser que outro esteja bem mais perto. */
function escolherPonto(estado: EstadoDoJogo, restos: readonly PontoDoResto[]): PontoDoResto | null {
  const { jogador, resto } = estado;
  let melhor: PontoDoResto | null = null;
  let menor = Number.POSITIVE_INFINITY;
  for (const ponto of restos) {
    const { ponto: antes } = resto;
    const mesmo = antes?.x === ponto.x && antes.z === ponto.z;
    const folga = mesmo ? RESTO.vantagemParaTrocarEmMetros : 0;
    const metros = Math.hypot(ponto.x - jogador.x, ponto.z - jogador.z) - folga;
    if (metros >= menor) continue;
    menor = metros;
    melhor = ponto;
  }
  return melhor && { tipo: melhor.tipo, x: melhor.x, y: melhor.y, z: melhor.z };
}

export function atualizarResto(
  estado: EstadoDoJogo,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const { resto, lodo } = estado;
  resto.procurarEmSegundos -= dtEmSegundos;
  if (resto.procurarEmSegundos > 0) return;
  resto.procurarEmSegundos = RESTO.procurarEmSegundos;
  resto.area = escolherArea(estado);
  if (resto.area < 0) {
    resto.ponto = null;
    return;
  }
  resto.faltam = nada();
  const restos = listarRestos(estado, resto.area, eventos);
  const sobra = lodo.restante[resto.area] ?? 0;
  resto.faltam.lama = sobra > limpoAutomaticoEm(lodo, resto.area) ? 1 : 0;
  resto.ponto = escolherPonto(estado, restos);
  // Primeiro o que se pega; a lama por último, porque a área se fecha sozinha com pouca.
  if (!resto.ponto) resto.ponto = acharLama(estado, resto.area);
}
