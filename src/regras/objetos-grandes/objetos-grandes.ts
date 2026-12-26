// Arrancar um objeto grande.

import { TRANCO } from '#configuracao/ferramentas/gancho/tranco';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import type { Alvo, Potencia } from '#regras/lixo/alvos/alvo';
import { terminarAlvo } from '#regras/lixo/alvos/terminar-alvo';
import { pagarInteiro } from '#regras/lixo/alvos/tirar-pecas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { type DadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';

/** Dano total que solta o objeto: a resistência de cada peça, para todas as peças. */
export function totalDoGrande(dados: DadosDaRegiao, alvo: Alvo): number {
  const area = dados.areas[alvo.area];
  if (!area) return Number.POSITIVE_INFINITY;
  return area.resistencia * REGRAS_DO_ALVO.big.fatorDaResistencia * area.pecasPorGrande;
}

/** Os primeiros objetos grandes: a mira ainda ensina a faixa clara. */
export function aprendendoAArrancar(estado: EstadoDoJogo): boolean {
  let tirados = 0;
  for (const alvo of estado.alvos)
    if (alvo.tipo === 'big' && alvo.pecasRestantes === 0) tirados += 1;
  return estado.regiao === 'plaza' && tirados < TRANCO.objetosDaLicao;
}

/** De 0 a 1: quanto do objeto grande já cedeu. */
export const progressoDoGrande = (dados: DadosDaRegiao, alvo: Alvo): number =>
  alvo.dano / totalDoGrande(dados, alvo);

/**
 * Um golpe no objeto grande. O progresso é o dano do próprio alvo: ele só se solta quando chega
 * ao total, e aí paga todas as peças de uma vez. Devolve quantas peças saíram.
 */
export function aplicarDanoDoGrande(
  estado: EstadoDoJogo,
  indice: number,
  potencia: Potencia,
  eventos: EventoDoJogo[],
): number {
  const alvo = estado.alvos[indice];
  const area = dadosDe(estado).areas[alvo?.area ?? -1];
  if (alvo?.tipo !== 'big' || !area || alvo.pecasRestantes === 0) return 0;
  eventos.push({ type: 'alvoAtingido', alvo: indice });
  alvo.dano += potencia.strength;
  if (alvo.dano < totalDoGrande(dadosDe(estado), alvo)) return 0;
  // O dinheiro entra agora, ao soltar, e não quando o objeto termina de voar.
  const pecas = pagarInteiro(estado, alvo, eventos);
  eventos.push({ type: 'grandeSolto', alvo: indice });
  terminarAlvo(estado, alvo, eventos);
  return pecas;
}
