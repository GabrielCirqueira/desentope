// O botão de usar com o machado ou a marreta na mão.

import { NIVEIS_DA_MARRETA } from '#configuracao/ferramentas/golpe/niveis-da-marreta';
import { NIVEIS_DO_MACHADO } from '#configuracao/ferramentas/golpe/niveis-do-machado';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { nivelDe, noNivel } from '#regras/ferramentas/comum/marcos-de-nivel';
import { abalarVizinho, rodarRachadura } from '#regras/ferramentas/comum/niveis-altos';
import { tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { atualizarGolpe, ehFerramentaDoGolpe } from '#regras/ferramentas/golpe/golpe';
import { finalOcupado } from '#regras/final/final-ocupado';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { ponte } from '#regras/lixo/usar/avisar-por-area';
import { usarUmaVez } from '#regras/lixo/usar/uma-puxada';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Quantas peças o golpe tira no mínimo: a parte do machado e o monte pequeno da marreta. */
function menosPecas(estado: EstadoDoJogo, alvo: Alvo): number {
  if (estado.ferramentas.segurado === 'axe')
    return Math.ceil(alvo.pecas * noNivel(NIVEIS_DO_MACHADO.parteDoMonte, nivelDe(estado, 'axe')));
  const { monteCaiEm, pecasDoMonteQueCai } = NIVEIS_DA_MARRETA;
  const pequeno = alvo.pecasRestantes <= pecasDoMonteQueCai;
  return pequeno && nivelDe(estado, 'sledgehammer') >= monteCaiEm ? alvo.pecasRestantes : 0;
}

/** A força que tira esse mínimo, seja qual for a da pessoa. */
function menosForca(estado: EstadoDoJogo, alvo: Alvo | undefined): number {
  const area = dadosDe(estado).areas[alvo?.area ?? -1];
  if (alvo?.tipo !== 'pile' || !area) return 0;
  return menosPecas(estado, alvo) * area.resistencia * REGRAS_DO_ALVO.pile.fatorDaResistencia;
}

/** Machado e marreta: o golpe sobe, desce e só tira quando encosta. */
export function atualizarUsoDoGolpe(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  const { segurado: ferramenta } = estado.ferramentas;
  const puxadas = atualizarGolpe(estado, segurado && !finalOcupado(estado), dt);
  if (puxadas === 0 || !ehFerramentaDoGolpe(ferramenta)) return;
  const alvo = estado.alvos[estado.alvoDaMira];
  const antes = alvo?.pecasRestantes ?? 0;
  usarUmaVez(estado, alvo, eventos, { fator: puxadas, menos: menosForca(estado, alvo) });
  if (!alvo || !tiraDaFerramenta(estado, ferramenta, alvo) || areasParaLiberar(estado, alvo) > 0)
    return;
  const from = eventos.length;
  abalarVizinho(estado, alvo, eventos);
  rodarRachadura(estado, alvo, eventos);
  ponte(estado, from, eventos, true);
  const pecas = antes - alvo.pecasRestantes;
  eventos.push({ type: 'golpeAcertou', ferramenta, alvo: alvo.indice, pecas });
}
