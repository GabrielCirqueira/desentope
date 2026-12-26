// Junta o que saiu de cada área num acontecimento só, e lembra em qual área se mexeu por último.

import { TOTAIS_DA_AREA } from '#configuracao/lixo/areas-da-praca';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const tiradoPorArea: number[] = [];

/**
 * Soma por área o que saiu dos alvos neste passo e avisa uma vez por área, para o som, as conquistas,
 * a faixa de área limpa e as dicas. Assim um punhado catado de uma vez não treme a tela uma vez por
 * peça.
 */
export function ponte(
  estado: EstadoDoJogo,
  from: number,
  eventos: EventoDoJogo[],
  paraMochila: boolean,
): void {
  const fim = eventos.length;
  let batida = -1;
  tiradoPorArea.length = 0;
  for (let i = from; i < fim; i++) {
    const evento = eventos[i];
    if (evento?.type === 'pecaLevada') {
      tiradoPorArea[evento.area] = (tiradoPorArea[evento.area] ?? 0) + evento.quantidade;
    }
    if (evento?.type === 'alvoAtingido') batida = estado.alvos[evento.alvo]?.area ?? -1;
  }
  let tirou = false;
  for (const [area, quantidade] of tiradoPorArea.entries()) {
    if (!quantidade) continue;
    tirou = true;
    eventos.push({ type: 'pecaTirada', indiceDaArea: area, quantidade, paraMochila });
  }
  if (!tirou && batida >= 0) eventos.push({ type: 'pecaAtingida', indiceDaArea: batida });
}

/**
 * Os campos antigos seguem a área em que a pessoa mexeu por último. `piecesLeft` guarda a mesma
 * fração que falta da área, nas peças da camada de mesmo número, para a barra, os raros e a
 * música seguirem coerentes até os tópicos que os refazem.
 */
export function seguirFoco(estado: EstadoDoJogo, area: number, dano: number): void {
  const restante = estado.areas[area]?.pecasRestantes ?? 0;
  const pecasDaArea = MATERIAIS[area]?.pecas ?? 0;
  estado.indiceDaArea = area;
  estado.pecasRestantes =
    restante === 0 ? 0 : Math.ceil((restante / (TOTAIS_DA_AREA[area] ?? 1)) * pecasDaArea);
  estado.dano = dano;
}
