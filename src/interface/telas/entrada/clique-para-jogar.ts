// Só aparece quando o navegador não deixa prender o mouse sozinho (art/design/telas/Clique.html).

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface CliqueParaPartida {
  definirVisivel(visivel: boolean): void;
}

const CHAVES: readonly (readonly [readonly ChaveDoTexto[], ChaveDoTexto])[] = [
  [['key.w', 'key.a', 'key.s', 'key.d'], 'play.walk'],
  [['key.mouse'], 'play.look'],
  [['key.click'], 'play.clean'],
];

export function criarCliqueParaPartida(pai: HTMLElement, aoClique: () => void): CliqueParaPartida {
  const tela = criarElemento(pai, 'click-to-play', 'button') as HTMLButtonElement;
  tela.type = 'button';
  const chamada = criarElemento(tela, 'placa amarela fixa', 'span');
  criarElemento(chamada, '', 'span').textContent = t('play.click');
  const ajuda = criarElemento(tela, 'shop-chip', 'span');
  for (const [chaves, rotulo] of CHAVES) {
    for (const chave of chaves) criarElemento(ajuda, 'tecla', 'span').textContent = t(chave);
    criarElemento(ajuda, 'click-label', 'span').textContent = t(rotulo);
  }
  tela.addEventListener('click', aoClique);
  tela.hidden = true;
  return {
    definirVisivel(visivel) {
      tela.hidden = !visivel;
    },
  };
}
