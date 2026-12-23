import { t } from '../../locales';
import '../styles/base.css';

export interface LoadingScreen {
  setProgress(ratio: number): void;
  fail(file: string): void;
  remove(): void;
}

export function createLoadingScreen(parent: HTMLElement): LoadingScreen {
  const root = document.createElement('div');
  root.className = 'loading';
  const text = document.createElement('p');
  text.textContent = t('loading.title');
  const track = document.createElement('div');
  track.className = 'loading-track';
  const bar = document.createElement('div');
  bar.className = 'loading-bar';
  track.append(bar);
  root.append(text, track);
  parent.append(root);

  return {
    setProgress(ratio) {
      bar.style.transform = `scaleX(${ratio})`;
    },
    fail(file) {
      text.textContent = t('loading.failed', { file });
      track.remove();
    },
    remove() {
      root.remove();
    },
  };
}
