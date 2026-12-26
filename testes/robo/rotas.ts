// Em que ordem o robô limpa as áreas.

import { AREAS, TRAVA_DA_AREA } from '#configuracao/lixo/areas-da-praca';

/** Em que ordem o robô faz as áreas. */
export type Rota = 'easy' | 'expensive' | 'random';

export const ROTAS: readonly Rota[] = ['easy', 'expensive', 'random'];

/** O concreto só abre com 4 áreas limpas: se viria antes, vai para logo depois delas. */
function esperarTrava(ordem: number[]): number[] {
  const lugar = ordem.indexOf(TRAVA_DA_AREA.area);
  if (lugar >= TRAVA_DA_AREA.areasNecessarias) return ordem;
  ordem.splice(lugar, 1);
  ordem.splice(TRAVA_DA_AREA.areasNecessarias, 0, TRAVA_DA_AREA.area);
  return ordem;
}

export function ordemDaArea(rota: Rota, semente: number): number[] {
  const ordem = AREAS.map((_, indice) => indice);
  if (rota === 'expensive') return esperarTrava(ordem.reverse());
  if (rota === 'random') {
    let valor = semente;
    for (let i = ordem.length - 1; i > 0; i--) {
      valor = (valor * 48_271) % 2_147_483_647;
      const j = valor % (i + 1);
      [ordem[i], ordem[j]] = [ordem[j] as number, ordem[i] as number];
    }
  }
  return esperarTrava(ordem);
}
