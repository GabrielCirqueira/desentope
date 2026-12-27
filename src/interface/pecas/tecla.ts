// A tecla desenhada: a do teclado e, ao lado, a do controle. O CSS mostra uma das duas.

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { type ChaveDoTexto, t } from '#textos/textos';

const CONTROLE: Partial<Record<ChaveDoTexto, ChaveDoTexto>> = {
  'key.click': 'pad.rt',
  'key.hold': 'pad.rt',
  'key.interact': 'pad.x',
  'key.pause': 'pad.menu',
  'key.run': 'pad.l3',
};

export function criarChave(pai: HTMLElement, chave: ChaveDoTexto): void {
  criarElemento(pai, 'tecla no-teclado', 'span').textContent = t(chave);
  const controle = CONTROLE[chave];
  if (controle) criarElemento(pai, 'tecla no-controle', 'span').textContent = t(controle);
}
