// Escuta o teclado e o mouse.
import type { GerenteDaEntrada } from '#entrada/gerente-da-entrada';

/** Liga o teclado e o mouse ao gerenciador. `isActive` diz se o jogo está com o mouse. */
export function escutarMouseDoTeclado(entrada: GerenteDaEntrada, ehAtivo: () => boolean): void {
  window.addEventListener('keydown', (evento) => {
    if (ehAtivo() && !evento.repeat) entrada.toque(evento.code);
  });
  window.addEventListener('keyup', (evento) => entrada.soltar(evento.code));
  window.addEventListener('mousedown', (evento) => {
    if (ehAtivo()) entrada.toque(`Mouse${evento.button}`);
  });
  // O botão direito é de varrer: o menu do navegador não pode abrir.
  window.addEventListener('contextmenu', (evento) => {
    if (ehAtivo()) evento.preventDefault();
  });
  window.addEventListener('mouseup', (evento) => entrada.soltar(`Mouse${evento.button}`));
  window.addEventListener('mousemove', (evento) => {
    if (ehAtivo()) entrada.moverOlhar(evento.movementX, evento.movementY);
  });
  window.addEventListener('blur', () => entrada.soltarTudo());
}
