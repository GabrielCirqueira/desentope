// Como jogar: quatro passos com foto e os botões (art/design/telas/Ajuda.html).
import { type TextKey, t } from '../../locales';
import { createElement } from '../hud/dom';
import '../styles/options.css';

export type HelpTab = 'keyboard' | 'pad';

const STEPS = [1, 2, 3, 4] as const;

const BUTTONS: Record<HelpTab, readonly (readonly [readonly TextKey[], TextKey])[]> = {
  keyboard: [
    [['key.w', 'key.a', 'key.s', 'key.d'], 'help.walk'],
    [['key.run'], 'help.run'],
    [['key.space'], 'help.jump'],
    [['key.crouch', 'key.ctrl'], 'help.slide'],
    [['key.click'], 'help.clean'],
    [['key.interact'], 'help.upgrades'],
    [['key.buy'], 'help.buy'],
    [['key.hide'], 'help.hide'],
    [['key.pause'], 'help.pause'],
  ],
  pad: [
    [['pad.leftStick'], 'help.walk'],
    [['pad.rightStick'], 'help.look'],
    [['pad.rt'], 'help.clean'],
    [['pad.a'], 'help.jump'],
    [['pad.b'], 'help.slide'],
    [['pad.lb'], 'help.run'],
    [['pad.x'], 'help.upgrades'],
    [['pad.dpad'], 'help.pick'],
    [['pad.menu'], 'help.pause'],
  ],
};

function createSteps(screen: HTMLElement): void {
  const row = createElement(screen, 'help-steps');
  for (const step of STEPS) {
    const card = createElement(row, 'help-step');
    const photo = createElement(card, '', 'img') as HTMLImageElement;
    photo.src = `/ui/ajuda-${step}.webp`;
    photo.alt = '';
    const head = createElement(card, 'help-step-head');
    createElement(head, 'help-step-number', 'span').textContent = String(step);
    createElement(head, '', 'h2').textContent = t(`help.step${step}`);
    createElement(card, '', 'p').textContent = t(`help.step${step}Text`);
  }
}

/** Uma linha para a feira e outra para o parque, que só aparecem depois de abrir cada rua. */
function createRegionNotes(screen: HTMLElement) {
  const notes = createElement(screen, 'help-notes');
  createElement(notes, '', 'p').textContent = t('help.tools');
  createElement(notes, '', 'p').textContent = t('help.revival');
  const market = createElement(notes, '', 'p');
  market.textContent = t('help.market');
  const park = createElement(notes, '', 'p');
  park.textContent = t('help.park');
  return (open: readonly string[]): void => {
    market.hidden = !open.includes('market');
    park.hidden = !open.includes('park');
  };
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
  createSteps(screen);
  const updateNotes = createRegionNotes(screen);
  const tabs = createElement(screen, 'options-tabs help-tabs');
  const body = createElement(screen, 'quadro com-abas help-body');

  const pick = (id: HelpTab): void => {
    body.replaceChildren();
    for (const [keys, label] of BUTTONS[id]) {
      const item = createElement(body, 'help-button');
      for (const key of keys) createElement(item, 'tecla', 'span').textContent = t(key);
      createElement(item, '', 'span').textContent = t(label);
    }
    for (const item of buttons) item.button.setAttribute('aria-selected', String(item.id === id));
  };
  const buttons = (['keyboard', 'pad'] as const).map((id) => {
    const button = createButton(tabs, 'aba', t(`help.tab.${id}`));
    button.addEventListener('click', () => pick(id));
    return { id, button };
  });

  return {
    pick,
    show(tab: HelpTab, regionsOpen: readonly string[] = []): void {
      pick(tab);
      updateNotes(regionsOpen);
      screen.hidden = false;
      back.focus();
    },
    hide(): void {
      screen.hidden = true;
    },
  };
}
