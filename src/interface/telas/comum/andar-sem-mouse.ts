// Andar pelas telas sem mouse: o que está aberto, o foco, as abas e as barras.

/** O que está por cima: um aviso, ou a tela aberta. Nulo no meio do jogo. */
export function abrirEscopo(raiz: HTMLElement): HTMLElement | null {
  return (
    raiz.querySelector<HTMLElement>('.aviso-central') ??
    raiz.querySelector<HTMLElement>('.tela:not([hidden]), .barraca:not([hidden])')
  );
}

export function moverFoco(escopo: HTMLElement, passo: number): void {
  const itens = [
    ...escopo.querySelectorAll<HTMLElement>('button:not([hidden]):not(:disabled), input'),
  ].filter((item) => item.offsetParent !== null);
  if (itens.length === 0) return;
  const indice = itens.indexOf(document.activeElement as HTMLElement);
  const proximo = indice < 0 ? 0 : (indice + passo + itens.length) % itens.length;
  itens[proximo]?.focus();
}

/** Com o foco numa barra, os lados mudam o valor. */
export function ajustarDeslizante(passo: number): boolean {
  const entrada = document.activeElement;
  if (!(entrada instanceof HTMLInputElement) || entrada.type !== 'range') return false;
  if (passo > 0) entrada.stepUp();
  else entrada.stepDown();
  entrada.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}

export function fundoDoClique(escopo: HTMLElement): boolean {
  const fundo = escopo.querySelector<HTMLElement>('.tela-voltar');
  fundo?.click();
  return fundo !== null;
}

export function trocarAba(escopo: HTMLElement, passo: number): void {
  const abas = [...escopo.querySelectorAll<HTMLElement>('.aba:not([hidden])')];
  const indice = abas.findIndex((aba) => aba.getAttribute('aria-selected') === 'true');
  const proximo = abas[(indice + passo + abas.length) % abas.length];
  proximo?.click();
  proximo?.focus();
}

const SETAS: Record<string, readonly [step: number, sideways: boolean]> = {
  ArrowUp: [-1, false],
  ArrowDown: [1, false],
  ArrowLeft: [-1, true],
  ArrowRight: [1, true],
};

/** As setas passam entre os controles da tela aberta. */
export function escutarSetasDoMenu(raiz: HTMLElement): void {
  window.addEventListener('keydown', (evento) => {
    const seta = SETAS[evento.code];
    const escopo = abrirEscopo(raiz);
    if (!seta || !escopo) return;
    const [passo, deLado] = seta;
    // Numa barra, os lados são do próprio controle do navegador.
    const ativo = document.activeElement;
    if (deLado && ativo instanceof HTMLInputElement) return;
    moverFoco(escopo, passo);
    // Senão a seta também mudaria o valor de um controle deslizante.
    evento.preventDefault();
  });
}
