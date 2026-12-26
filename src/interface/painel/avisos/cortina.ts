import { CURTAIN } from '#configuracao/regioes/cortina';
import { createElement } from '#interface/pecas/escrever-no-html';

export interface Curtain {
  /** Desce, avisa que está coberta, espera um instante e sobe. */
  play(title: string, onCovered: () => void | Promise<void>): void;
}

const wait = (seconds: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, seconds * 1000));

export function createCurtain(parent: HTMLElement): Curtain {
  const curtain = createElement(parent, 'cortina');
  const sign = createElement(curtain, 'cortina-placa');
  curtain.style.setProperty('--cortina-desce', `${CURTAIN.downSeconds}s`);
  curtain.style.setProperty('--cortina-sobe', `${CURTAIN.upSeconds}s`);
  let busy = false;
  return {
    play(title, onCovered) {
      if (busy) return;
      busy = true;
      sign.textContent = title;
      curtain.classList.add('desce');
      void (async () => {
        await wait(CURTAIN.downSeconds);
        await onCovered();
        await wait(CURTAIN.holdSeconds);
        curtain.classList.remove('desce');
        await wait(CURTAIN.upSeconds);
        busy = false;
      })();
    },
  };
}
