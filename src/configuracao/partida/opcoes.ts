// Opções do jogador: limites e padrões, como em docs/referencia/tecnico.md.

import { QUALITY_LEVELS } from '#configuracao/qualidade/niveis';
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
  /** Os dois botões: o nome do texto do primeiro e do segundo. */
  labels: readonly [string, string];
  /** O valor do primeiro botão. */
  first: boolean;
}

const slider = (min: number, max: number, value: number, step = 1): NumberSetting => ({
  kind: 'number',
  min,
  max,
  step,
  default: value,
});
const toggle = (
  value: boolean,
  labels: readonly [string, string] = ['options.yes', 'options.no'],
  first = true,
): SwitchSetting => ({ kind: 'switch', default: value, labels, first });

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
  fullscreen: toggle(false, ['options.fullscreen.on', 'options.fullscreen.off']),
  frameLimit: choice(['30', '60', '120', 'none'], 'none'),
  showHints: toggle(true),
  dogCompanion: toggle(true),
  // Mirou num alvo que pede outra ferramenta que você já tem: o jogo a pega para você (tópico 145).
  autoTool: toggle(false),
  // Pisca do placar, feixe do ralo e clarões pela metade.
  reduceGlow: toggle(false),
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
  toggleClean: toggle(false, ['options.toggleClean.hold', 'options.toggleClean.click'], false),
  shakePercent: slider(0, 100, 50, 10),
  // Só o que aparece jogando: contador, dinheiro, ferramentas, avisos. Os menus não mudam.
  uiScalePercent: slider(50, 140, 100, 10),
} as const;

export type SettingKey = keyof typeof SETTINGS;

type ValueOf<S> = S extends NumberSetting ? number : S extends SwitchSetting ? boolean : string;

export type Settings = { [K in SettingKey]: ValueOf<(typeof SETTINGS)[K]> };

export const SETTING_TABS = [
  { id: 'audio', keys: ['masterVolume', 'effectsVolume', 'ambienceVolume', 'musicVolume'] },
  { id: 'video', keys: ['quality', 'fullscreen', 'frameLimit', 'fovDegrees', 'uiScalePercent'] },
  { id: 'game', keys: ['showHints', 'autoTool', 'alwaysRun', 'dogCompanion'] },
  { id: 'controls', keys: ['sensitivity', 'invertY'] },
  { id: 'accessibility', keys: ['toggleClean', 'shakePercent', 'reduceGlow'] },
] as const satisfies readonly { id: string; keys: readonly SettingKey[] }[];

/** Acima disto a mochila não cabe ao lado da barra de ferramentas e sobe. */
export const UI_BIG_PERCENT = 130;

/** Com "reduzir brilhos", quanto sobra de cada brilho. */
export const REDUCED_GLOW = 0.5;
