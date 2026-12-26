// O rodo atravessa a foto da praça conforme o carregamento anda (art/design/telas/Carregando.html).

import { createNotice } from '#interface/painel/avisos/aviso-de-qualidade';
import { createElement } from '#interface/pecas/escrever-no-html';
import { t } from '../../../locales/index';
import '../../estilos/base/geral.css';
import '../../estilos/telas/entrada.css';

export interface LoadingScreen {
  setProgress(ratio: number): void;
  /** Não carregou: tentar de novo ou, no programa, sair. */
  fail(file: string, quit: (() => void) | null): void;
  remove(): void;
}

const TIPS = ['loading.tip1', 'loading.tip2', 'loading.tip3'] as const;

function createPicture(parent: HTMLElement, source: string, className = ''): void {
  const image = createElement(parent, className, 'img') as HTMLImageElement;
  image.src = `/ui/${source}.webp`;
  image.alt = '';
}

/** O quadro de baixo: a porcentagem, o rodo que é barra e a dica. */
function createStatus(root: HTMLElement) {
  const card = createElement(root, 'loading-card');
  const percent = createElement(card, 'loading-percent');
  const column = createElement(card, 'loading-column');
  const fill = createElement(createElement(column, 'barra'), '', 'i');
  const tip = createElement(column, 'loading-tip');
  return { percent, fill, tip };
}

export function createLoadingScreen(parent: HTMLElement): LoadingScreen {
  const root = createElement(parent, 'loading');
  createPicture(root, 'alto-limpo', 'loading-photo');
  createPicture(createElement(root, 'loading-dirty'), 'alto-sujo', 'loading-photo');
  createPicture(createElement(root, 'loading-drips'), 'pingos');
  createPicture(root, 'rodo', 'loading-squeegee');
  const { percent, fill, tip } = createStatus(root);
  let shown = -1;

  const setProgress = (ratio: number): void => {
    // A barra nunca volta.
    const value = Math.round(Math.max(shown, Math.min(1, ratio) * 100));
    if (value === shown) return;
    shown = value;
    root.style.setProperty('--feito', String(value));
    percent.textContent = t('hud.percent', { percent: value });
    fill.style.width = `${value}%`;
    tip.textContent = t(TIPS[Math.min(TIPS.length - 1, Math.floor(value / 34))] ?? TIPS[0]);
  };
  setProgress(0);

  return {
    setProgress,
    fail(file, quit) {
      // O nome do arquivo fica no registro: ajuda quem for consertar.
      console.warn(t('loading.failed', { file }));
      createNotice(parent, {
        title: 'notice.failed.title',
        text: t('notice.failed.text'),
        buttons: [
          { label: 'notice.retry', run: () => window.location.reload() },
          ...(quit ? [{ label: 'menu.quit' as const, run: quit }] : []),
        ],
      });
    },
    remove() {
      root.remove();
    },
  };
}
