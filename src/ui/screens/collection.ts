import { RARES } from '../../config/rares';
import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { createPanel } from './panel';
import '../styles/collection.css';

const COLUMNS = 6;
const ROWS = 4;

function createSlot(grid: HTMLElement, index: number) {
  const figure = document.createElement('figure');
  const thumb = document.createElement('div');
  thumb.className = 'thumb';
  const image = document.createElement('i');
  const column = index % COLUMNS;
  const row = Math.floor(index / COLUMNS);
  image.style.backgroundPosition = `${(column * 100) / (COLUMNS - 1)}% ${(row * 100) / (ROWS - 1)}%`;
  const name = document.createElement('figcaption');
  thumb.append(image);
  figure.append(thumb, name);
  grid.append(figure);
  return { figure, image, name };
}

export function createCollection(parent: HTMLElement, onClose: () => void) {
  const panel = createPanel(parent, 'collection', t('collection.title'));
  const count = panel.addText('screen-info');
  const grid = document.createElement('div');
  grid.className = 'collection';
  panel.body.append(grid);
  const slots = RARES.map((rare, index) => ({ id: rare.id, ...createSlot(grid, index) }));
  panel.addButton(t('shop.close'), onClose);

  return {
    hide: panel.hide,
    /** `sheet` é a imagem com as miniaturas, desenhada por quem sabe desenhar. */
    show({ raresFound }: GameState, sheet: string): void {
      count.textContent = t('collection.count', { found: raresFound.length, total: RARES.length });
      for (const { id, figure, image, name } of slots) {
        const found = raresFound.includes(id);
        figure.classList.toggle('missing', !found);
        image.style.backgroundImage = `url(${sheet})`;
        name.textContent = found ? t(`rare.${id}`) : t('collection.unknown');
      }
      panel.show();
    },
  };
}
