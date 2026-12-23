// Opções do jogador: limites e padrões, como em docs/tecnico.md.
export interface NumberSetting {
  kind: 'number';
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface SwitchSetting {
  kind: 'switch';
  default: boolean;
}

const slider = (min: number, max: number, value: number, step = 1): NumberSetting => ({
  kind: 'number',
  min,
  max,
  step,
  default: value,
});
const toggle = (value: boolean): SwitchSetting => ({ kind: 'switch', default: value });

export const SETTINGS = {
  fovDegrees: slider(60, 100, 75),
  // O navegador só entra em tela cheia quando a pessoa pede.
  fullscreen: toggle(false),
  masterVolume: slider(0, 100, 80, 5),
  musicVolume: slider(0, 100, 50, 5),
  effectsVolume: slider(0, 100, 80, 5),
  ambienceVolume: slider(0, 100, 60, 5),
  sensitivity: slider(1, 10, 5),
  invertY: toggle(false),
  shakePercent: slider(0, 100, 50, 10),
} as const;

export type SettingKey = keyof typeof SETTINGS;

export type Settings = {
  [K in SettingKey]: (typeof SETTINGS)[K]['kind'] extends 'number' ? number : boolean;
};

export const SETTING_GROUPS: ReadonlyArray<{
  id: 'video' | 'audio' | 'controls' | 'accessibility';
  keys: readonly SettingKey[];
}> = [
  { id: 'video', keys: ['fovDegrees', 'fullscreen'] },
  { id: 'audio', keys: ['masterVolume', 'musicVolume', 'effectsVolume', 'ambienceVolume'] },
  { id: 'controls', keys: ['sensitivity', 'invertY'] },
  { id: 'accessibility', keys: ['shakePercent'] },
];
