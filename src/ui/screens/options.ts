import { SETTING_GROUPS, SETTINGS, type SettingKey, type Settings } from '../../config/settings';
import { t } from '../../locales';
import { createPanel } from './panel';

export interface OptionsHandlers {
  onChange(key: SettingKey, value: number | boolean): void;
  onReset(): void;
  onBack(): void;
}

function createControl(parent: HTMLElement, key: SettingKey, handlers: OptionsHandlers) {
  const row = document.createElement('label');
  row.className = 'option';
  const name = document.createElement('span');
  name.textContent = t(`options.${key}`);
  const input = document.createElement('input');
  const value = document.createElement('output');
  const setting = SETTINGS[key];
  if (setting.kind === 'switch') {
    input.type = 'checkbox';
  } else {
    input.type = 'range';
    Object.assign(input, { min: setting.min, max: setting.max, step: setting.step });
  }
  input.addEventListener(setting.kind === 'switch' ? 'change' : 'input', () => {
    handlers.onChange(key, setting.kind === 'switch' ? input.checked : Number(input.value));
  });
  row.append(name, input, value);
  parent.append(row);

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
