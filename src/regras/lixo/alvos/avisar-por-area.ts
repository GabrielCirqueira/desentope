// Junta o que saiu de cada área num acontecimento só, e lembra em qual área se mexeu por último.

import { TOTAIS_DA_AREA } from '#configuracao/lixo/areas-da-praca';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const tiradoPorArea: number[] = [];

/**
 * Ponte para o resto do jogo, que ainda fala em camadas: cada acontecimento dos alvos vira o
 * antigo da área correspondente (a área é a camada de mesmo número). Quem lê o evento antigo
 * (som, conquistas, tela de área limpa, dicas) segue funcionando. Um punhado catado de uma vez
 * vira um evento só por área, para a tela não tremer uma vez por peça.
 * TODO: cada um passa a ouvir os eventos novos, e a ponte sai.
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
  const esquerda = estado.areas[area]?.pecasRestantes ?? 0;
  const pecasDaArea = MATERIAIS[area]?.pecas ?? 0;
  estado.indiceDaArea = area;
  estado.pecasRestantes =
    esquerda === 0 ? 0 : Math.ceil((esquerda / (TOTAIS_DA_AREA[area] ?? 1)) * pecasDaArea);
  estado.dano = dano;
}
