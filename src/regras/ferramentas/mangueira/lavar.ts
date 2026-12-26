// Lavar a sujeira com a mangueira.
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import type { Alvo, Potencia } from '#regras/lixo/alvos/alvo';
import { terminarAlvo } from '#regras/lixo/alvos/terminar-alvo';
import { pagarInteiro } from '#regras/lixo/alvos/tirar-pecas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { type DadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';

/** Dano total que apaga a sujeira: a resistência de cada peça, para todas as peças. */
export function lavarTotal(dados: DadosDaRegiao, alvo: Alvo): number {
  const area = dados.areas[alvo.area];
  if (!area) return Number.POSITIVE_INFINITY;
  return area.resistencia * REGRAS_DO_ALVO.dirt.fatorDaResistencia * area.pecasPorSujeira;
}

/** De 0 a 1: quanto da mancha já saiu. */
export const lavarProgresso = (dados: DadosDaRegiao, alvo: Alvo): number =>
  alvo.dano / lavarTotal(dados, alvo);

/**
 * A ferramenta passando na mancha: ela vai saindo com o tempo em cima, e o dinheiro entra uma vez
 * só, quando some. `amount` é o quanto de dano este passo faz. Devolve quantas peças saíram.
 */
export function aplicarLavagem(
  estado: EstadoDoJogo,
  indice: number,
  potencia: Potencia,
  eventos: EventoDoJogo[],
  quantia: number = potencia.strength,
): number {
  const alvo = estado.alvos[indice];
  if (alvo?.tipo !== 'dirt' || alvo.pecasRestantes === 0) return 0;
  alvo.dano += quantia;
  if (alvo.dano < lavarTotal(dadosDe(estado), alvo)) return 0;
  eventos.push({ type: 'alvoAtingido', alvo: indice });
  const pecas = pagarInteiro(estado, alvo, eventos);
  terminarAlvo(estado, alvo, eventos);
  return pecas;
}
