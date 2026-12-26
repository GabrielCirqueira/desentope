export function createElement(parent: HTMLElement, className: string, tag = 'div'): HTMLElement {
  const element = document.createElement(tag);
  element.className = className;
  parent.append(element);
  return element;
}

/** Só escreve no HTML quando o texto muda: escrever a cada quadro custa caro. */
export function createText(parent: HTMLElement, className: string, tag = 'div') {
  const element = createElement(parent, className, tag);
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
