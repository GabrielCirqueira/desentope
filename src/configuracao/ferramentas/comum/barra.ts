import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';

/** Os espaços da barra, na ordem: a tecla de cada um e o ícone da versão básica. */
export const TOOLBAR_SLOTS: readonly { tool: GariToolId; key: string; icon: string | null }[] = [
  { tool: 'scrubber', key: '1', icon: 'hand-brush' },
  { tool: 'rake', key: '2', icon: 'rake' },
  { tool: 'grabber', key: '3', icon: 'grabber' },
  { tool: 'shovel', key: '4', icon: 'shovel' },
  { tool: 'hook', key: '5', icon: 'hook' },
  { tool: 'hose', key: '6', icon: 'hose' },
  { tool: 'axe', key: '7', icon: 'axe' },
  { tool: 'sledgehammer', key: '8', icon: 'sledgehammer' },
];

export const TOOLBAR = {
  handsKey: 'X',
  handsIcon: 'hand',
  iconFolder: 'icons/3d/tools',
  nameSeconds: 1.2,
  shakeSeconds: 0.6,
} as const;
