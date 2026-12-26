// O controle nas telas: o direcional (ou o analógico) anda, A confirma, B volta, LB e RB trocam de aba.
import type { MapaDoControle } from '#entrada/controle/controle';

export type AcaoDoMenu =
  'up' | 'down' | 'left' | 'right' | 'confirm' | 'back' | 'prevTab' | 'nextTab';

const VARA = 0.6;

function lerControle(mapa: MapaDoControle, controle: Gamepad): Record<AcaoDoMenu, boolean> {
  const { menu, eixos } = mapa;
  const apertado = (indice: number) => controle.buttons[indice]?.pressed === true;
  const x = controle.axes[eixos.moveX] ?? 0;
  const y = controle.axes[eixos.moveY] ?? 0;
  return {
    up: apertado(menu.up) || y < -VARA,
    down: apertado(menu.down) || y > VARA,
    left: apertado(menu.left) || x < -VARA,
    right: apertado(menu.right) || x > VARA,
    confirm: apertado(menu.confirm),
    back: apertado(menu.back),
    prevTab: apertado(menu.prevTab),
    nextTab: apertado(menu.nextTab),
  };
}

/** Avisa uma vez a cada aperto. */
export function escutarControleDoMenu(
  mapa: MapaDoControle,
  aoAcao: (acao: AcaoDoMenu) => void,
): void {
  let antes: Partial<Record<AcaoDoMenu, boolean>> = {};
  const consultar = (): void => {
    requestAnimationFrame(consultar);
    const controle = navigator.getGamepads?.().find((item) => item?.connected);
    if (!controle) return;
    const agora = lerControle(mapa, controle);
    for (const acao of Object.keys(agora) as AcaoDoMenu[]) {
      if (agora[acao] && !antes[acao]) aoAcao(acao);
    }
    antes = agora;
  };
  requestAnimationFrame(consultar);
}
