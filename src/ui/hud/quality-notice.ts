import '../styles/quality-notice.css';

export interface QualityNoticeAction {
  label: string;
  run(): void;
}

export interface QualityNoticeOptions {
  message: string;
  closeLabel: string;
  action?: QualityNoticeAction;
}

/** Aviso curto sobre a qualidade, sempre com um botão para fechar. */
export function createQualityNotice(parent: HTMLElement, options: QualityNoticeOptions) {
  const notice = document.createElement('div');
  notice.className = 'quality-notice';
  notice.setAttribute('role', 'status');
  const text = document.createElement('span');
  text.textContent = options.message;
  notice.append(text);
  const addButton = (label: string, onClick: () => void) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', onClick);
    notice.append(button);
  };
  const close = () => notice.remove();
  if (options.action) {
    const { label, run } = options.action;
    addButton(label, run);
  }
  addButton(options.closeLabel, close);
  parent.append(notice);
  return { close };
}
