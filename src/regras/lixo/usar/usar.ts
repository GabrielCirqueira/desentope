// O botão de usar no alvo mirado.

import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { atualizarRalo } from '#regras/agua/abrir-ralo';
import { passoDoCombo } from '#regras/ferramentas/comum/gestos';
import { podeBeLavado } from '#regras/ferramentas/comum/posse-e-troca';
import { ehFerramentaDoGolpe, zerarGolpe } from '#regras/ferramentas/golpe/golpe';
import { atualizarPa } from '#regras/ferramentas/pa/pa';
import { finalOcupado } from '#regras/final/final-ocupado';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { atualizarTranco } from '#regras/lixo/usar/dar-tranco';
import { usarUmaVez } from '#regras/lixo/usar/uma-puxada';
import { arrancar, estaLigado, puxarParceiro } from '#regras/lixo/usar/usar-gancho';
import { atualizarUsoDoGolpe } from '#regras/lixo/usar/usar-golpe';
import { escolherSolto, esvaziarGarrafas, puxarTaxa } from '#regras/lixo/usar/usar-pegador';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarItensDoRaroVisivel } from '#regras/raros/raros';

/** O ralo na mira, a pá, o machado e a marreta têm o próprio tempo. Verdadeiro se é um deles. */
function usarComTemposProprios(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): boolean {
  if (atualizarRalo(estado, segurado, dt, eventos)) return true;
  if (estado.ferramentas.segurado === 'shovel') {
    atualizarPa(estado, segurado, dt, eventos);
    return true;
  }
  estado.gesto.cargaDaPa = 0;
  if (ehFerramentaDoGolpe(estado.ferramentas.segurado)) {
    atualizarUsoDoGolpe(estado, segurado, dt, eventos);
    return true;
  }
  zerarGolpe(estado.gesto.swing);
  return false;
}

/** Lavar é com o jato, não com puxadas. */
const estaLavando = (estado: EstadoDoJogo, alvo: Alvo): boolean =>
  estado.ferramentas.segurado === 'hose' && podeBeLavado(alvo);

/** Preso num objeto grande, o gancho puxa em trancos. */
const puxarOGrande = (
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): boolean => arrancar(estado, dt, eventos) || atualizarTranco(estado, segurado, dt, eventos);

/** Segurar o botão puxa o alvo mirado, no ritmo da melhoria de Velocidade. */
export function atualizarUso(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  estado.esperaDaPuxadaEmSegundos -= dt;
  if (usarComTemposProprios(estado, segurado, dt, eventos)) return;
  if (estado.ferramentas.segurado === 'grabber') passoDoCombo(estado, false, dt, eventos);
  const ligado = estaLigado(estado, segurado, dt, eventos);
  if (puxarOGrande(estado, segurado, dt, eventos)) return;
  if (!segurado) {
    esvaziarGarrafas(estado, dt, eventos);
    estado.esperaDaPuxadaEmSegundos = Math.max(estado.esperaDaPuxadaEmSegundos, 0);
    return;
  }
  if (estado.esperaDaPuxadaEmSegundos > 1e-9) return;
  const alvo = estado.alvos[estado.alvoDaMira];
  const raro = pegarItensDoRaroVisivel(estado).length > 0;
  if (finalOcupado(estado)) return;
  if (!raro && escolherSolto(estado, alvo, dt, eventos)) return;
  if (!raro && (!alvo || !ligado || estaLavando(estado, alvo))) return;
  const antes = eventos.length;
  usarUmaVez(estado, alvo, eventos);
  if (alvo && estado.ferramentas.segurado === 'hook') puxarParceiro(estado, alvo, eventos);
  if (estado.ferramentas.segurado === 'grabber' && eventos.length > antes)
    passoDoCombo(estado, true, 0, eventos);
  // Guarda o atraso de até um passo, para o ritmo não cair por arredondamento.
  const resto = Math.max(estado.esperaDaPuxadaEmSegundos, -TEMPOS.passoEmSegundos);
  estado.esperaDaPuxadaEmSegundos = 1 / puxarTaxa(estado) + resto;
}
