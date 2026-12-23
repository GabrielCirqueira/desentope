/** Camada de HTML por cima do jogo, onde ficam telas e informações. */
export function createUiRoot(parent: HTMLElement): HTMLElement {
  const element = document.createElement('div');
  element.className = 'ui-root';
  parent.append(element);
  return element;
}
