// Liga o controle às telas abertas. No jogo (sem tela), quem lê o controle são as regras.
import { GAMEPAD } from '#configuracao/entrada/controle';
import {
  adjustSlider,
  clickBack,
  moveFocus,
  openScope,
  switchTab,
} from '#interface/telas/comum/andar-sem-mouse';
import { watchDevice } from '../input/device';
import { listenMenuPad, type MenuAction } from '../input/menu-pad';
import type { Screens } from './screens';

export function startMenuPad(root: HTMLElement, screens: Screens): void {
  watchDevice();
  const move = (scope: HTMLElement, step: number) => moveFocus(scope, step);
  const actions: Record<MenuAction, (scope: HTMLElement) => void> = {
    up: (scope) => move(scope, -1),
    down: (scope) => move(scope, 1),
    left: (scope) => {
      if (!adjustSlider(-1)) move(scope, -1);
    },
    right: (scope) => {
      if (!adjustSlider(1)) move(scope, 1);
    },
    confirm: (scope) => {
      const active = document.activeElement;
      if (active instanceof HTMLElement && scope.contains(active)) active.click();
      else move(scope, 1);
    },
    back: (scope) => {
      // Um aviso só se fecha pelos botões dele.
      if (scope.classList.contains('notice')) return;
      if (!clickBack(scope)) screens.back();
    },
    prevTab: (scope) => switchTab(scope, -1),
    nextTab: (scope) => switchTab(scope, 1),
  };
  listenMenuPad(GAMEPAD, (action) => {
    const scope = openScope(root);
    if (scope) actions[action](scope);
  });
}
