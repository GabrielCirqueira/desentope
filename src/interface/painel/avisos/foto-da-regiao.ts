// O antes e depois da região limpa, embaixo da faixa com o nome dela, por alguns segundos.
import { FINALE } from '#configuracao/final/cena-final';
import { createElement } from '#interface/pecas/escrever-no-html';
import { type TextKey, t } from '../../../locales/index';

export function createRegionPhoto(parent: HTMLElement) {
  const card = createElement(parent, 'faixa-foto');
  card.hidden = true;
  const row = createElement(card, 'faixa-foto-par');
  const side = (label: TextKey): HTMLImageElement => {
    const figure = createElement(row, '', 'figure');
    const image = createElement(figure, '', 'img') as HTMLImageElement;
    image.alt = t(label);
    createElement(figure, '', 'figcaption').textContent = t(label);
    return image;
  };
  const before = side('result.before');
  const after = side('result.after');
  let timer: number | undefined;
  return (images: { before: string; after: string }): void => {
    before.src = images.before;
    after.src = images.after;
    card.hidden = false;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      card.hidden = true;
    }, FINALE.photoSeconds * 1000);
  };
}
