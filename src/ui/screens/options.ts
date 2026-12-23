import { SETTING_GROUPS, SETTINGS, type SettingKey, type Settings } from '../../config/settings';
import { type TextKey, t } from '../../locales';
import { createPanel } from './panel';

export interface OptionsHandlers {
  onChange(key: SettingKey, value: number | boolean | string): void;
  onReset(): void;
  onBack(): void;
}

function createChoice(
  row: HTMLElement,
  key: SettingKey,
  options: readonly string[],
  handlers: OptionsHandlers,
) {
  const select = document.createElement('select');
  for (const option of options) {
    const item = document.createElement('option');
    item.value = option;
    item.textContent = t(`options.${key}.${option}` as TextKey);
    select.append(item);
  }
  select.addEventListener('change', () => handlers.onChange(key, select.value));
  row.append(select);
  return (settings: Readonly<Settings>): void => {
    select.value = String(settings[key]);
  };
}

function createControl(parent: HTMLElement, key: SettingKey, handlers: OptionsHandlers) {
  const row = document.createElement('label');
  row.className = 'option';
  const name = document.createElement('span');
  name.textContent = t(`options.${key}`);
  row.append(name);
  parent.append(row);
  const setting = SETTINGS[key];
  if (setting.kind === 'choice') return createChoice(row, key, setting.options, handlers);

  const input = document.createElement('input');
  const value = document.createElement('output');
  if (setting.kind === 'switch') {
    input.type = 'checkbox';
  } else {
    input.type = 'range';
    Object.assign(input, { min: setting.min, max: setting.max, step: setting.step });
  }
  input.addEventListener(setting.kind === 'switch' ? 'change' : 'input', () => {
    handlers.onChange(key, setting.kind === 'switch' ? input.checked : Number(input.value));
  });
  row.append(input, value);

  return (settings: Readonly<Settings>): void => {
    const current = settings[key];
    if (typeof current === 'boolean') input.checked = current;
    else input.value = String(current);
    value.textContent = typeof current === 'boolean' ? '' : String(current);
  };
}

export function createOptions(parent: HTMLElement, handlers: OptionsHandlers) {
  const panel = createPanel(parent, 'options', t('menu.options'));
  const updates = SETTING_GROUPS.flatMap((group) => {
    const title = document.createElement('h2');
    title.textContent = t(`options.group.${group.id}`);
    panel.body.append(title);
    return group.keys.map((key) => createControl(panel.body, key, handlers));
  });
  panel.addButton(t('options.reset'), handlers.onReset);
  panel.addButton(t('options.back'), handlers.onBack);
  return {
    show: panel.show,
    hide: panel.hide,
    update(settings: Readonly<Settings>): void {
      for (const update of updates) update(settings);
    },
  };
}
