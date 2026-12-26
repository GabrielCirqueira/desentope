/** Camada de HTML por cima do jogo, onde ficam telas e informações. */
export function criarRaizDoUi(pai: HTMLElement): HTMLElement {
  const elemento = document.createElement('div');
  elemento.className = 'ui-root';
  pai.append(elemento);
  return elemento;
}
