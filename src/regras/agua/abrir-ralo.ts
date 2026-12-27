// Abrir o ralo segurando o botão: três trancos de um segundo, com qualquer força e ferramenta.
import { RALO } from '#configuracao/lixo/tipos-de-alvo';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { terminarAlvo } from '#regras/lixo/alvos/terminar-alvo';
import { pagarPecas } from '#regras/lixo/alvos/tirar-pecas';
import { ponte, seguirFoco } from '#regras/lixo/usar/avisar-por-area';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const SEGUNDOS_DO_RALO = RALO.trancos * RALO.trancoEmSegundos;

/**
 * Há quantos segundos o ralo é puxado, contando as outras vezes: no ralo, `dano` é esse tempo. Na
 * partida antiga era força gasta; aí vale o que as peças que já saíram dizem.
 */
function segundosDoRalo({ dano, pecas, pecasRestantes }: Alvo): number {
  const pelasPecas = RALO.trancos - Math.ceil((pecasRestantes / pecas) * RALO.trancos - 1e-9);
  const tempo = dano < SEGUNDOS_DO_RALO ? dano : 0;
  return Math.max(tempo, pelasPecas * RALO.trancoEmSegundos);
}

/** De 0 a 1, para o anel da mira. */
export const progressoDoRalo = (alvo: Alvo): number => segundosDoRalo(alvo) / SEGUNDOS_DO_RALO;

/** Quantos trancos cabem neste tempo. */
const trancosEm = (segundos: number): number => Math.floor(segundos / RALO.trancoEmSegundos + 1e-9);

/** As peças saem repartidas pelos trancos; a última espera o fim, para o ralo não acabar antes. */
function darTranco(estado: EstadoDoJogo, alvo: Alvo, passo: number, eventos: EventoDoJogo[]): void {
  const fim = passo >= RALO.trancos;
  const parte = (RALO.trancos - passo) / RALO.trancos;
  const ficam = fim ? 0 : Math.max(1, Math.floor(alvo.pecas * parte));
  const from = eventos.length;
  eventos.push({ type: 'alvoAtingido', alvo: alvo.indice });
  if (alvo.pecasRestantes > ficam) pagarPecas(estado, alvo, alvo.pecasRestantes - ficam, eventos);
  eventos.push({ type: 'trancoDoRalo', alvo: alvo.indice, passo });
  if (fim) {
    alvo.dano = 0;
    terminarAlvo(estado, alvo, eventos);
  }
  ponte(estado, from, eventos, false);
  seguirFoco(estado, alvo.area, 0);
}

/** Verdadeiro se o alvo mirado é um ralo liberado: aí quem manda no botão é ele. */
export function atualizarRalo(
  estado: EstadoDoJogo,
  segurado: boolean,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): boolean {
  const alvo = estado.alvos[estado.alvoDaMira];
  if (alvo?.tipo !== 'drain' || alvo.pecasRestantes === 0) return false;
  if (!segurado || raloRestanteParaLimpo(estado, alvo.area) > 0) return false;
  const antes = segundosDoRalo(alvo);
  alvo.dano = antes + dtEmSegundos;
  const passo = trancosEm(alvo.dano);
  if (passo > trancosEm(antes)) darTranco(estado, alvo, passo, eventos);
  return true;
}
