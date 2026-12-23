import { LAYERS, type LayerId } from '../../config/layers';
import { LAYER_NOTICE_SECONDS } from '../../config/timing';
import { t } from '../../locales';
import { formatTime } from '../format';
import '../styles/layer-cleared.css';

export interface ClearedLayer {
  layerIndex: number;
  /** Quanto durou esta camada. */
  seconds: number;
}

function line(parent: HTMLElement, tag: string): HTMLElement {
  const element = document.createElement(tag);
  parent.append(element);
  return element;
}

/** Aviso por cima do jogo, que some sozinho: não para nem pede clique. */
export function createLayerCleared(parent: HTMLElement) {
  const box = document.createElement('div');
  box.className = 'layer-cleared';
  box.hidden = true;
  box.setAttribute('role', 'status');
  const title = line(box, 'h2');
  const time = line(box, 'p');
  const next = line(box, 'p');
  parent.append(box);
  let timer = 0;
  return {
    show({ layerIndex, seconds }: ClearedLayer): void {
      const layer = (index: number) => t(`layer.${LAYERS[index]?.id as LayerId}`);
      title.textContent = t('cleared.title', { layer: layer(layerIndex) });
      time.textContent = t('cleared.time', { time: formatTime(seconds) });
      next.textContent = LAYERS[layerIndex + 1]
        ? t('cleared.next', { layer: layer(layerIndex + 1) })
        : '';
      box.hidden = false;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        box.hidden = true;
      }, LAYER_NOTICE_SECONDS * 1000);
    },
  };
}
