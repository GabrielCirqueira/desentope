import { t } from '../../locales';
import { createPanel } from './panel';

const LINES = ['credits.made', 'credits.tools', 'credits.art', 'credits.audio'] as const;

export function createCredits(parent: HTMLElement, onBack: () => void) {
  const panel = createPanel(parent, 'credits', t('credits.title'));
  for (const key of LINES) panel.addText('screen-info', t(key));
  panel.addButton(t('options.back'), onBack);
  return panel;
}
