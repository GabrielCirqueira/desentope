// O que a pessoa usou por último: teclado e mouse, ou controle. Fica marcado na raiz da página,
// e o CSS troca as teclas desenhadas.
const VARA = 0.5;
export type Aparelho = 'keyboard' | 'pad';

const marcar = (aparelho: Aparelho): void => {
  if (document.documentElement.dataset.device !== aparelho) {
    document.documentElement.dataset.device = aparelho;
  }
};

const estaUsado = (controle: Gamepad): boolean =>
  controle.buttons.some((botao) => botao.pressed) ||
  controle.axes.some((eixo) => Math.abs(eixo) > VARA);

export function pegarAparelho(): Aparelho {
  return document.documentElement.dataset.device === 'pad' ? 'pad' : 'keyboard';
}

export function vigiarAparelho(): void {
  marcar('keyboard');
  for (const type of ['keydown', 'mousedown', 'mousemove'] as const) {
    window.addEventListener(type, () => marcar('keyboard'));
  }
  const consultar = (): void => {
    if (navigator.getGamepads?.().some((controle) => controle && estaUsado(controle)))
      marcar('pad');
    requestAnimationFrame(consultar);
  };
  requestAnimationFrame(consultar);
}
