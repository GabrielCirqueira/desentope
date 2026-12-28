// O gancho: o clique o lança, ele prende no alvo e puxa pela corda enquanto se segura.

import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { NIVEIS_DO_GANCHO } from '#configuracao/ferramentas/gancho/niveis-do-gancho';
import { TRANCO } from '#configuracao/ferramentas/gancho/tranco';
import { ehAndandoParaTras } from '#regras/ferramentas/comum/gestos';
import { nivelDe } from '#regras/ferramentas/comum/marcos-de-nivel';
import { parceiroDe } from '#regras/ferramentas/comum/niveis-altos';
import { tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { melhorFerramenta } from '#regras/ferramentas/comum/sugestao';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

export type EtapaDoGancho = 'idle' | 'flying' | 'stuck' | 'returning';

export interface EstadoDoGancho {
  etapa: EtapaDoGancho;
  /** Há quanto tempo está nesta etapa. */
  segundos: number;
  /** O alvo para onde foi lançado, ou -1. */
  alvo: number;
  /** Nível 20: o segundo objeto grande preso junto, ou -1. */
  parceiro: number;
  /** Preso num objeto grande: há quanto tempo a pessoa recua sem parar. */
  arranqueEmSegundos: number;
  /** Preso num objeto grande: de 0 a 1, quanto a corda está esticada. */
  carga: number;
  /** Preso num objeto grande: há quanto tempo o botão está solto. */
  soltoEmSegundos: number;
  /** Já lançou neste clique: segurando, só sai de novo se houver outro alvo na mira. */
  gasto: boolean;
}

export const criarGancho = (): EstadoDoGancho => ({
  etapa: 'idle',
  segundos: 0,
  alvo: -1,
  parceiro: -1,
  arranqueEmSegundos: 0,
  carga: 0,
  soltoEmSegundos: 0,
  gasto: false,
});

function entrar(gancho: EstadoDoGancho, etapa: EtapaDoGancho): void {
  gancho.etapa = etapa;
  gancho.segundos = 0;
  gancho.arranqueEmSegundos = 0;
  gancho.carga = 0;
  gancho.soltoEmSegundos = 0;
}

function podeLancar(estado: EstadoDoJogo): boolean {
  const mirado = estado.alvos[estado.alvoDaMira];
  return !estado.hook.gasto || (mirado !== undefined && tiraDaFerramenta(estado, 'hook', mirado));
}

function lancar(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const { hook: gancho } = estado;
  gancho.alvo = estado.alvoDaMira;
  gancho.parceiro = -1;
  gancho.gasto = true;
  entrar(gancho, 'flying');
  eventos.push({ type: 'ganchoJogado', alvo: gancho.alvo });
}

/** Chegou na ponta do voo: prende no que a ferramenta tira; no resto, bate e volta. */
function pousar(estado: EstadoDoJogo, segurado: boolean, eventos: EventoDoJogo[]): void {
  const { hook: gancho } = estado;
  const alvo = estado.alvos[gancho.alvo];
  const ali = alvo !== undefined && alvo.pecasRestantes > 0;
  const preso = ali && areasParaLiberar(estado, alvo) > 0;
  const batidas = ali && !preso && tiraDaFerramenta(estado, 'hook', alvo);
  // Bateu no que ele não tira: a batida seca de sempre, e a mira ensina qual pegar.
  if (preso) eventos.push({ type: 'alvoPreso', alvo: gancho.alvo });
  else if (ali && !batidas)
    eventos.push({
      type: 'ferramentaErrada',
      precisar: melhorFerramenta(estado, alvo),
    });
  if (batidas && segurado && estado.alvoDaMira === gancho.alvo) {
    entrar(gancho, 'stuck');
    gancho.parceiro = parceiroDe(estado, gancho.alvo);
    eventos.push({ type: 'ganchoPreso', alvo: gancho.alvo });
    return;
  }
  entrar(gancho, 'returning');
}

/** Num objeto grande, soltar é dar o tranco: o gancho espera um pouco pelo seguinte. */
function largou(estado: EstadoDoJogo, segurado: boolean, dt: number): boolean {
  const { hook: gancho } = estado;
  gancho.soltoEmSegundos = segurado ? 0 : gancho.soltoEmSegundos + dt;
  if (estado.alvos[gancho.alvo]?.tipo !== 'big') return !segurado;
  return gancho.soltoEmSegundos > TRANCO.esperaEmSegundos;
}

/**
 * Anda com o gancho um passo. Devolve verdadeiro enquanto ele está preso e puxando: só então a
 * regra de puxar tira peças.
 */
export function atualizarGancho(
  estado: EstadoDoJogo,
  segurado: boolean,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): boolean {
  const { hook: gancho } = estado;
  if (estado.ferramentas.segurado !== 'hook') {
    if (gancho.etapa !== 'idle') Object.assign(gancho, criarGancho());
    return false;
  }
  if (!segurado) gancho.gasto = false;
  gancho.segundos += dtEmSegundos;
  const chegou = gancho.segundos >= GESTOS.hook.vooEmSegundos - 1e-9;
  if (gancho.etapa === 'idle' && segurado && podeLancar(estado)) lancar(estado, eventos);
  else if (gancho.etapa === 'flying' && chegou) pousar(estado, segurado, eventos);
  else if (gancho.etapa === 'returning' && chegou) entrar(gancho, 'idle');
  else if (gancho.etapa === 'stuck') {
    const alvo = estado.alvos[gancho.alvo];
    const livre = !alvo || alvo.pecasRestantes === 0 || estado.alvoDaMira !== gancho.alvo;
    if (largou(estado, segurado, dtEmSegundos) || livre) entrar(gancho, 'returning');
  }
  return gancho.etapa === 'stuck';
}

/** Nível 10: preso num objeto grande, recuar com força o arranca de uma vez. Verdadeiro no tranco. */
export function arrancado(estado: EstadoDoJogo, dtEmSegundos: number): boolean {
  const { hook: gancho } = estado;
  const { arranqueEm, arranqueEmSegundos } = NIVEIS_DO_GANCHO;
  const grande = estado.alvos[gancho.alvo]?.tipo === 'big';
  if (gancho.etapa !== 'stuck' || !grande || nivelDe(estado, 'hook') < arranqueEm) return false;
  gancho.arranqueEmSegundos = ehAndandoParaTras(estado)
    ? gancho.arranqueEmSegundos + dtEmSegundos
    : 0;
  return gancho.arranqueEmSegundos >= arranqueEmSegundos;
}
