import { t } from '../../locales';
import { createPanel } from './panel';

export function createConfirm(parent: HTMLElement, onAccept: () => void, onCancel: () => void) {
  const panel = createPanel(parent, 'confirm', t('menu.newGame'));
  panel.addText('screen-info', t('confirm.question'));
  // Cancelar vem primeiro: é o que recebe o foco.
  panel.addButton(t('confirm.cancel'), onCancel);
  panel.addButton(t('confirm.accept'), onAccept);
  return panel;
}
