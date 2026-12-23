import { t } from '../../locales';
import '../styles/base.css';

export interface ClickToPlay {
  setVisible(visible: boolean): void;
}

export function createClickToPlay(parent: HTMLElement, onClick: () => void): ClickToPlay {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'click-to-play';
  const controls = document.createElement('small');
  controls.textContent = t('play.controls');
  button.append(t('play.click'), controls);
  button.addEventListener('click', onClick);
  parent.append(button);
  return {
    setVisible(visible) {
      button.hidden = !visible;
    },
  };
}
