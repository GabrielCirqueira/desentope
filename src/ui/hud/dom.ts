export function createElement(parent: HTMLElement, className: string): HTMLElement {
  const element = document.createElement('div');
  element.className = className;
  parent.append(element);
  return element;
}

/** Só escreve no HTML quando o texto muda: escrever a cada quadro custa caro. */
export function createText(parent: HTMLElement, className: string) {
  const element = createElement(parent, className);
  let shown = '';
  return {
    element,
    set(text: string): void {
      if (text === shown) return;
      shown = text;
      element.textContent = text;
      element.hidden = text === '';
    },
  };
}
