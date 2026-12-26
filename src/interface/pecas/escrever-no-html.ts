// Cria elementos e escreve textos no HTML.
export function criarElemento(pai: HTMLElement, className: string, etiqueta = 'div'): HTMLElement {
  const elemento = document.createElement(etiqueta);
  elemento.className = className;
  pai.append(elemento);
  return elemento;
}

/** Só escreve no HTML quando o texto muda: escrever a cada quadro custa caro. */
export function criarTexto(pai: HTMLElement, className: string, etiqueta = 'div') {
  const elemento = criarElemento(pai, className, etiqueta);
  let mostrado = '';
  return {
    elemento,
    set(texto: string): void {
      if (texto === mostrado) return;
      mostrado = texto;
      elemento.textContent = texto;
      elemento.hidden = texto === '';
    },
  };
}
