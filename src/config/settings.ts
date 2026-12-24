// Opções do jogador: limites e padrões, como em docs/tecnico.md.

import { QUALITY_LEVELS } from './quality';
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

export interface ChoiceSetting {
  kind: 'choice';
  options: readonly string[];
  default: string;
}

const choice = (options: readonly string[], value: string): ChoiceSetting => ({
  kind: 'choice',
  options,
  default: value,
});

export const SETTINGS = {
  fovDegrees: slider(60, 100, 75),
  // 'auto' escolhe pelo nome da placa de vídeo. Vale na próxima vez que o jogo abrir.
  quality: choice(['auto', ...QUALITY_LEVELS], 'auto'),
  // O navegador só entra em tela cheia quando a pessoa pede.
  fullscreen: toggle(false),
  masterVolume: slider(0, 100, 80, 5),
  musicVolume: slider(0, 100, 50, 5),
  effectsVolume: slider(0, 100, 80, 5),
  ambienceVolume: slider(0, 100, 60, 5),
  sensitivity: slider(1, 10, 5),
  invertY: toggle(false),
  // Correr sem segurar Shift; segurar passa a andar.
  alwaysRun: toggle(false),
  // Vender sozinho ao chegar perto da caçamba.
  // Um clique liga a limpeza, outro desliga: para não cansar a mão.
  toggleClean: toggle(false),
  shakePercent: slider(0, 100, 50, 10),
  uiScalePercent: slider(80, 140, 100, 10),
} as const;

export type SettingKey = keyof typeof SETTINGS;

type ValueOf<S> = S extends NumberSetting ? number : S extends SwitchSetting ? boolean : string;

export type Settings = { [K in SettingKey]: ValueOf<(typeof SETTINGS)[K]> };

export const SETTING_GROUPS: ReadonlyArray<{
  id: 'video' | 'audio' | 'controls' | 'accessibility';
  keys: readonly SettingKey[];
}> = [
  { id: 'video', keys: ['fovDegrees', 'quality', 'fullscreen'] },
  { id: 'audio', keys: ['masterVolume', 'musicVolume', 'effectsVolume', 'ambienceVolume'] },
  { id: 'controls', keys: ['sensitivity', 'invertY', 'alwaysRun', 'toggleClean'] },
  { id: 'accessibility', keys: ['shakePercent', 'uiScalePercent'] },
];
