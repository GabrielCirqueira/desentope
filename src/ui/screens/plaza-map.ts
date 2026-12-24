import { AREAS } from '../../config/areas';
import type { LayerId } from '../../config/layers';
import { t } from '../../locales';
import { getAreaPercent } from '../../sim/areas';
import type { GameState } from '../../sim/state';

/** Onde cada área fica no desenho (3 × 3), vendo a praça de cima, com a caçamba embaixo. */
const GRID: readonly (number | null)[] = [3, 4, 5, 2, null, 6, 1, 0, 7];

/** Oito quadrados com a porcentagem de cada área. Não é uma câmera nova: só um desenho. */
export function createPlazaMap(body: HTMLElement) {
  const grid = document.createElement('div');
  grid.className = 'plaza-map';
  body.append(grid);
  const cells = GRID.map((area) => {
    const cell = document.createElement('div');
    cell.className = area === null ? 'plaza-cell plaza-center' : 'plaza-cell';
    grid.append(cell);
    return { area, cell };
  });
  return {
    update(state: GameState): void {
      for (const { area, cell } of cells) {
        if (area === null) continue;
        const rules = AREAS[area];
        if (!rules) continue;
        const percent = getAreaPercent(state, area);
        const name = t(`layer.${rules.id as LayerId}`);
        cell.textContent = t('hud.layer', { name, percent });
        cell.style.setProperty('--icon-url', `url("/icons/3d/areas/${rules.id}.webp")`);
        cell.dataset.done = String(percent >= 100);
      }
    },
  };
}
