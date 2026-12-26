// Andar pelas telas sem mouse: o que está aberto, o foco, as abas e as barras.
import '../../estilos/telas/moldura.css';

/** O que está por cima: um aviso, ou a tela aberta. Nulo no meio do jogo. */
export function openScope(root: HTMLElement): HTMLElement | null {
  return (
    root.querySelector<HTMLElement>('.notice') ??
    root.querySelector<HTMLElement>('.screen:not([hidden]), .shop:not([hidden])')
  );
}

export function moveFocus(scope: HTMLElement, step: number): void {
  const items = [
    ...scope.querySelectorAll<HTMLElement>('button:not([hidden]):not(:disabled), input'),
  ].filter((item) => item.offsetParent !== null);
  if (items.length === 0) return;
  const index = items.indexOf(document.activeElement as HTMLElement);
  const next = index < 0 ? 0 : (index + step + items.length) % items.length;
  items[next]?.focus();
}

/** Com o foco numa barra, os lados mudam o valor. */
export function adjustSlider(step: number): boolean {
  const input = document.activeElement;
  if (!(input instanceof HTMLInputElement) || input.type !== 'range') return false;
  if (step > 0) input.stepUp();
  else input.stepDown();
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}

export function clickBack(scope: HTMLElement): boolean {
  const back = scope.querySelector<HTMLElement>('.screen-back');
  back?.click();
  return back !== null;
}

export function switchTab(scope: HTMLElement, step: number): void {
  const tabs = [...scope.querySelectorAll<HTMLElement>('.aba:not([hidden])')];
  const index = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
  const next = tabs[(index + step + tabs.length) % tabs.length];
  next?.click();
  next?.focus();
}

const ARROWS: Record<string, readonly [step: number, sideways: boolean]> = {
  ArrowUp: [-1, false],
  ArrowDown: [1, false],
  ArrowLeft: [-1, true],
  ArrowRight: [1, true],
};

/** As setas passam entre os controles da tela aberta. */
export function listenMenuArrows(root: HTMLElement): void {
  window.addEventListener('keydown', (event) => {
    const arrow = ARROWS[event.code];
    const scope = openScope(root);
    if (!arrow || !scope) return;
    const [step, sideways] = arrow;
    // Numa barra, os lados são do próprio controle do navegador.
    const active = document.activeElement;
    if (sideways && active instanceof HTMLInputElement) return;
    moveFocus(scope, step);
    // Senão a seta também mudaria o valor de um controle deslizante.
    event.preventDefault();
  });
}
