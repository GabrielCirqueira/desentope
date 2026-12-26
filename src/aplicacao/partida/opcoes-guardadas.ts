import { SETTINGS, type SettingKey, type Settings } from '#configuracao/partida/opcoes';

function sanitizeValue(key: SettingKey, value: unknown): number | boolean | string {
  const setting = SETTINGS[key];
  if (setting.kind === 'choice') {
    return typeof value === 'string' && setting.options.includes(value) ? value : setting.default;
  }
  if (setting.kind === 'switch') return typeof value === 'boolean' ? value : setting.default;
  const valid =
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= setting.min &&
    value <= setting.max;
  return valid ? value : setting.default;
}

/** Dado de fora entra como `unknown`: valor inválido volta ao padrão. */
export function sanitizeSettings(raw: unknown): Settings {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const keys = Object.keys(SETTINGS) as SettingKey[];
  const entries = keys.map((key) => [key, sanitizeValue(key, source[key])]);
  return Object.fromEntries(entries) as Settings;
}

export interface SettingsStore {
  get(): Readonly<Settings>;
  set(key: SettingKey, value: number | boolean | string): void;
  /** Volta ao padrão as opções pedidas, ou todas. */
  reset(keys?: readonly SettingKey[]): void;
  /** Chama na hora e a cada mudança. */
  subscribe(listener: (settings: Readonly<Settings>) => void): void;
}

export function createSettingsStore(raw: unknown = null): SettingsStore {
  let current = sanitizeSettings(raw);
  const listeners: Array<(settings: Readonly<Settings>) => void> = [];
  const publish = () => {
    for (const listener of listeners) listener(current);
  };
  return {
    get: () => current,
    set(key, value) {
      current = sanitizeSettings({ ...current, [key]: value });
      publish();
    },
    reset(keys) {
      const defaults = sanitizeSettings(null);
      current = keys
        ? { ...current, ...Object.fromEntries(keys.map((key) => [key, defaults[key]])) }
        : defaults;
      publish();
    },
    subscribe(listener) {
      listeners.push(listener);
      listener(current);
    },
  };
}
