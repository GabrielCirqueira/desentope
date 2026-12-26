// As opções em cinco abas (art/design/telas/Opcoes.html).
import {
  SETTING_TABS,
  SETTINGS,
  type SettingKey,
  type Settings,
} from '#configuracao/partida/opcoes';
import { createElement } from '#interface/pecas/escrever-no-html';
import { type TextKey, t } from '../../../locales/index';
import '../../estilos/telas/opcoes.css';

export interface OptionsHandlers {
  onChange(key: SettingKey, value: number | boolean | string): void;
  /** Volta ao padrão só o que está na aba. */
  onReset(keys: readonly SettingKey[]): void;
  onBack(): void;
}

type Update = (settings: Readonly<Settings>) => void;
type TabId = (typeof SETTING_TABS)[number]['id'];

const UNITS: Partial<Record<SettingKey, TextKey>> = {
  fovDegrees: 'options.unit.degrees',
  sensitivity: 'options.unit.plain',
};

function createButton(parent: HTMLElement, className: string, label: string): HTMLButtonElement {
  const button = createElement(parent, className, 'button') as HTMLButtonElement;
  button.type = 'button';
  button.textContent = label;
  return button;
}

/** Escolhas e liga/desliga viram botões lado a lado. */
function createButtons(
  row: HTMLElement,
  key: SettingKey,
  values: readonly (readonly [string | boolean, TextKey])[],
  handlers: OptionsHandlers,
): Update {
  const group = createElement(row, 'option-group');
  const buttons = values.map(([value, label]) => {
    const button = createButton(group, 'opcao', t(label));
    button.addEventListener('click', () => handlers.onChange(key, value));
    return { value, button };
  });
  return (settings) => {
    for (const { value, button } of buttons) {
      button.setAttribute('aria-pressed', String(settings[key] === value));
    }
  };
}

/** A barra de arrastar é um rodo: o controle fica por cima, invisível. */
function createSlider(row: HTMLElement, key: SettingKey, handlers: OptionsHandlers): Update {
  const setting = SETTINGS[key];
  if (setting.kind !== 'number') throw new Error(`Opção sem barra: ${key}`);
  const track = createElement(row, 'option-slider');
  const fill = createElement(createElement(track, 'barra'), '', 'i');
  const input = createElement(track, '', 'input') as HTMLInputElement;
  Object.assign(input, { type: 'range', min: setting.min, max: setting.max, step: setting.step });
  input.setAttribute('aria-label', t(`options.${key}` as TextKey));
  const value = createElement(row, 'option-value', 'output');
  input.addEventListener('input', () => handlers.onChange(key, Number(input.value)));
  return (settings) => {
    const current = Number(settings[key]);
    input.value = String(current);
    const share = (current - setting.min) / (setting.max - setting.min);
    fill.style.width = `${share * 100}%`;
    value.textContent = t(UNITS[key] ?? 'hud.percent', { percent: current, value: current });
  };
}

function createRow(parent: HTMLElement, key: SettingKey, handlers: OptionsHandlers): Update {
  const row = createElement(parent, 'option-row');
  createElement(row, 'option-name', 'span').textContent = t(`options.${key}` as TextKey);
  const setting = SETTINGS[key];
  if (setting.kind === 'number') return createSlider(row, key, handlers);
  if (setting.kind === 'choice') {
    const values = setting.options.map(
      (option) => [option, `options.${key}.${option}` as TextKey] as const,
    );
    return createButtons(row, key, values, handlers);
  }
  const [on, off] = setting.labels;
  return createButtons(
    row,
    key,
    [
      [setting.first, on as TextKey],
      [!setting.first, off as TextKey],
    ],
    handlers,
  );
}

function createHeader(screen: HTMLElement, onBack: () => void): HTMLButtonElement {
  createElement(screen, 'titulo screen-title', 'h1').textContent = t('menu.options');
  const back = createButton(screen, 'placa fixa centro screen-back', t('screen.back'));
  back.addEventListener('click', onBack);
  return back;
}

export function createOptions(parent: HTMLElement, handlers: OptionsHandlers) {
  const screen = createElement(parent, 'screen options-screen');
  screen.hidden = true;
  createHeader(screen, handlers.onBack);
  const tabs = createElement(screen, 'options-tabs');
  const body = createElement(screen, 'quadro com-abas options-body');
  const updates: Update[] = [];
  let open: TabId = SETTING_TABS[0].id;

  const pages = SETTING_TABS.map(({ id, keys }) => {
    const tab = createButton(tabs, 'aba', t(`options.tab.${id}`));
    const page = createElement(body, 'options-page');
    for (const key of keys) updates.push(createRow(page, key, handlers));
    tab.addEventListener('click', () => pick(id));
    return { id, keys, tab, page };
  });

  const pick = (id: TabId): void => {
    open = id;
    for (const item of pages) {
      item.page.hidden = item.id !== id;
      item.tab.setAttribute('aria-selected', String(item.id === id));
    }
  };

  const reset = createButton(screen, 'placa fixa centro options-reset', t('options.reset'));
  reset.addEventListener('click', () => {
    handlers.onReset(pages.find((item) => item.id === open)?.keys ?? []);
  });

  return {
    pick,
    show(): void {
      pick(SETTING_TABS[0].id);
      screen.hidden = false;
      pages[0]?.tab.focus();
    },
    hide(): void {
      screen.hidden = true;
    },
    update(settings: Readonly<Settings>): void {
      for (const update of updates) update(settings);
    },
  };
}
