// Uma puxada no alvo, com a ferramenta da mão.

import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { potenciaDoGesto } from '#regras/ferramentas/comum/gestos';
import { molharVizinhos } from '#regras/ferramentas/comum/niveis-altos';
import { tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { melhorFerramenta } from '#regras/ferramentas/comum/sugestao';
import { aplicarLavagem, danoDaLavagem } from '#regras/ferramentas/mangueira/lavar';
import type { Alvo, Potencia } from '#regras/lixo/alvos/alvo';
import { usarAlvo } from '#regras/lixo/alvos/regra-por-tipo';
import { aplicarDano } from '#regras/lixo/alvos/tirar-pecas';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { catar } from '#regras/lixo/mochila/recolher-punhado';
import { ponte, seguirFoco } from '#regras/lixo/usar/avisar-por-area';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { recolherRaroNoAlcance } from '#regras/raros/raros';

/** Usa um alvo uma vez, como o botão faria: o deslize cata os soltos por onde passa. */
export function usarAlvoUmaVez(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  usarUmaVez(estado, alvo, eventos);
}

const potenciaDe = (estado: EstadoDoJogo): Potencia => {
  const { strength: forca, capacidade, alcanceEmMetros } = pegarNumerosDe(estado);
  return potenciaDoGesto(estado, { strength: forca, capacidade, alcanceEmMetros });
};

/** A ferramenta de chão passou no alvo: o solto é catado, a mancha gasta o tempo deste passo. */
export function usarPorFerramenta(
  estado: EstadoDoJogo,
  alvo: Alvo,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const potencia = potenciaDe(estado);
  const from = eventos.length;
  if (alvo.tipo === 'dirt') {
    const forca = potencia.strength * pegarNumerosDe(estado).puxadasPorSegundo;
    const quantia = danoDaLavagem(estado, alvo, forca, dtEmSegundos);
    aplicarLavagem(estado, alvo.indice, potencia, eventos, quantia);
  } else if (alvo.tipo === 'pile') aplicarDano(estado, alvo.indice, potencia, eventos);
  else catar(estado, alvo.indice, potencia, eventos);
  if (eventos.length === from) return;
  ponte(estado, from, eventos, REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos);
  seguirFoco(estado, alvo.area, alvo.dano);
}

interface Puxada {
  /** Quantas vezes a força de uma puxada comum. */
  fator?: number;
  /** A força mínima, seja qual for a da pessoa. */
  menos?: number;
  /** As peças vão direto para a caçamba, vendidas. */
  paraCacamba?: boolean;
  /** Não troca a puxada por um raro que esteja por perto. */
  semRaro?: boolean;
}

const SIMPLES: Puxada = {};

/** Uma puxada no alvo, com a ferramenta da mão. */
export function usarUmaVez(
  estado: EstadoDoJogo,
  alvo: Alvo | undefined,
  eventos: EventoDoJogo[],
  { fator = 1, menos = 0, paraCacamba = false, semRaro = false }: Puxada = SIMPLES,
): void {
  const potencia = potenciaDe(estado);
  potencia.strength = Math.max(potencia.strength * fator, menos);
  potencia.paraCacamba = paraCacamba;
  const from = eventos.length;
  // Um raro à vista e ao alcance vem primeiro: o mesmo clique o recolhe, sem usar a mochila.
  if (!semRaro && recolherRaroNoAlcance(estado, eventos)) {
    ponte(estado, from, eventos, false);
    return;
  }
  // Ferramenta errada não tira nada: o jogo avisa, e a mira ensina qual pegar.
  if (alvo && !tiraDaFerramenta(estado, estado.ferramentas.segurado, alvo)) {
    eventos.push({
      type: 'ferramentaErrada',
      precisar: melhorFerramenta(estado, alvo),
    });
    return;
  }
  if (alvo && areasParaLiberar(estado, alvo) > 0) {
    eventos.push({ type: 'alvoPreso', alvo: alvo.indice });
    return;
  }
  if (alvo) usarAlvo(estado, alvo, potencia, eventos);
  if (alvo) molharVizinhos(estado, alvo, potencia, eventos);
  const rastelando = estado.ferramentas.segurado === 'rake';
  const paraMochila =
    !rastelando && !paraCacamba && (!alvo || REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos);
  ponte(estado, from, eventos, paraMochila);
  seguirFoco(estado, alvo?.area ?? estado.indiceDaArea, alvo?.dano ?? 0);
}
