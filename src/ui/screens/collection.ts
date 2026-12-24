import { RARES } from '../../config/rares';
import { t } from '../../locales';
import type { GameState } from '../../sim/state';
import { createPanel } from './panel';
import '../styles/collection.css';

function createSlot(grid: HTMLElement) {
  const figure = document.createElement('figure');
  const thumb = document.createElement('div');
  thumb.className = 'thumb';
  const image = document.createElement('img');
  image.alt = '';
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
  const slots = RARES.map((rare) => ({ id: rare.id, ...createSlot(grid) }));
  panel.addButton(t('shop.close'), onClose);

  return {
    hide: panel.hide,
    show({ raresFound }: GameState): void {
      count.textContent = t('collection.count', { found: raresFound.length, total: RARES.length });
      for (const { id, figure, image, name } of slots) {
        const found = raresFound.includes(id);
        figure.classList.toggle('missing', !found);
        image.src = `/icons/3d/${found ? 'rares' : 'rares-locked'}/${id}.webp`;
        name.textContent = found ? t(`rare.${id}`) : t('collection.unknown');
      }
      panel.show();
    },
  };
}
