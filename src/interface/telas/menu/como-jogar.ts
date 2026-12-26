// Como jogar: quatro páginas com quatro passos cada, e os botões (art/design/telas/Ajuda.html).

import { createElement } from '#interface/pecas/escrever-no-html';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/telas/opcoes.css';

export type HelpTab = 'keyboard' | 'pad';

const PAGES = ['clean', 'plaza', 'market', 'park'] as const;
type HelpPage = (typeof PAGES)[number];

/** Os passos de cada página: a foto `ajuda-<n>` e os textos `help.step<n>`. */
const STEPS = {
  clean: [1, 2, 3, 4],
  plaza: [5, 6, 7, 8],
  market: [9, 10, 11, 12],
  park: [13, 14, 15, 16],
} as const;

/** O nome do botão de cada aparelho dentro dos textos. */
const NAMES: Record<HelpTab, Record<'use' | 'click' | 'map', TextKey>> = {
  keyboard: { use: 'key.interact', click: 'key.click', map: 'key.map' },
  pad: { use: 'pad.x', click: 'pad.rt', map: 'pad.view' },
};

const BUTTONS: Record<HelpTab, readonly (readonly [readonly TextKey[], TextKey])[]> = {
  keyboard: [
    [['key.w', 'key.a', 'key.s', 'key.d'], 'help.walk'],
    [['key.run'], 'help.run'],
    [['key.space'], 'help.jump'],
    [['key.crouch', 'key.ctrl'], 'help.slide'],
    [['key.click'], 'help.clean'],
    [['key.interact'], 'help.upgrades'],
    [['key.tools'], 'help.toolsKeys'],
    [['key.map'], 'help.map'],
    [['key.pause'], 'help.pause'],
  ],
  pad: [
    [['pad.leftStick'], 'help.walk'],
    [['pad.rightStick'], 'help.look'],
    [['pad.rt'], 'help.clean'],
    [['pad.a'], 'help.jump'],
    [['pad.b'], 'help.slide'],
    [['pad.l3'], 'help.run'],
    [['pad.x'], 'help.upgrades'],
    [['pad.lb', 'pad.rb'], 'help.toolsKeys'],
    [['pad.view'], 'help.map'],
    [['pad.menu'], 'help.pause'],
  ],
};

function drawSteps(row: HTMLElement, page: HelpPage, device: HelpTab): void {
  row.replaceChildren();
  const names = NAMES[device];
  const words = { use: t(names.use), click: t(names.click), map: t(names.map) };
  for (const [index, step] of STEPS[page].entries()) {
    const card = createElement(row, 'help-step');
    const photo = createElement(card, '', 'img') as HTMLImageElement;
    photo.src = `/ui/ajuda-${step}.webp`;
    photo.alt = '';
    const head = createElement(card, 'help-step-head');
    createElement(head, 'help-step-number', 'span').textContent = String(index + 1);
    createElement(head, '', 'h2').textContent = t(`help.step${step}`);
    createElement(card, '', 'p').textContent = t(`help.step${step}Text`, words);
  }
}

function createButton(parent: HTMLElement, className: string, label: string): HTMLButtonElement {
  const button = createElement(parent, className, 'button') as HTMLButtonElement;
  button.type = 'button';
  button.textContent = label;
  return button;
}

export function createHelp(parent: HTMLElement, onBack: () => void) {
  const screen = createElement(parent, 'screen help-screen');
  screen.hidden = true;
  createElement(screen, 'titulo screen-title', 'h1').textContent = t('menu.help');
  const back = createButton(screen, 'placa fixa centro screen-back', t('screen.back'));
  back.addEventListener('click', onBack);
  let device: HelpTab = 'keyboard';
  let page: HelpPage = 'clean';
  const pageTabs = createElement(screen, 'options-tabs help-pages');
  const row = createElement(screen, 'help-steps');
  const tabs = createElement(screen, 'options-tabs help-tabs');
  const body = createElement(screen, 'quadro com-abas help-body');

  const pages = PAGES.map((id) => {
    const button = createButton(pageTabs, 'aba', t(`help.page.${id}`));
    button.addEventListener('click', () => turn(id));
    return { id, button };
  });
  const turn = (id: HelpPage): void => {
    page = id;
    drawSteps(row, page, device);
    for (const item of pages) item.button.setAttribute('aria-selected', String(item.id === id));
  };

  const pick = (id: HelpTab): void => {
    device = id;
    turn(page);
    body.replaceChildren();
    for (const [keys, label] of BUTTONS[id]) {
      const item = createElement(body, 'help-button');
      for (const key of keys) createElement(item, 'tecla', 'span').textContent = t(key);
      createElement(item, '', 'span').textContent = t(label);
    }
    for (const item of buttons) item.button.setAttribute('aria-selected', String(item.id === id));
  };
  const buttons = (['keyboard', 'pad'] as const).map((id) => {
    const button = createButton(tabs, 'aparelho', t(`help.tab.${id}`));
    button.addEventListener('click', () => pick(id));
    return { id, button };
  });

  return {
    pick,
    show(tab: HelpTab, regionsOpen: readonly string[] = []): void {
      page = 'clean';
      pick(tab);
      // A feira e o parque só entram na ajuda depois de abertos.
      for (const { id, button } of pages)
        button.hidden = (id === 'market' || id === 'park') && !regionsOpen.includes(id);
      screen.hidden = false;
      back.focus();
    },
    hide(): void {
      screen.hidden = true;
    },
  };
}
