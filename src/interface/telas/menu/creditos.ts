// Quem fez e com o quê (art/design/telas/Creditos.html).

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { type ChaveDoTexto, t } from '#textos/textos';

const BLOCOS: readonly (readonly [ChaveDoTexto, readonly ChaveDoTexto[]])[] = [
  ['credits.creation', ['credits.name', 'credits.studio']],
  ['credits.madeWith', ['credits.tools', 'credits.models']],
  ['credits.sounds', ['credits.soundsEleven', 'credits.soundsOwn']],
  ['credits.fonts', ['credits.fontsName', 'credits.fontsLicense']],
  ['credits.ai', ['credits.aiText']],
];

export function criarCreditos(pai: HTMLElement, aoFundo: () => void) {
  const tela = criarElemento(pai, 'tela tela-de-creditos');
  tela.hidden = true;
  criarElemento(tela, 'titulo tela-titulo', 'h1').textContent = t('credits.title');
  const fundo = criarElemento(tela, 'placa fixa centro tela-voltar', 'button') as HTMLButtonElement;
  fundo.type = 'button';
  criarElemento(fundo, '', 'span').textContent = t('screen.back');
  fundo.addEventListener('click', aoFundo);
  const cartao = criarElemento(tela, 'quadro creditos-cartao');
  for (const [titulo, linhas] of BLOCOS) {
    const bloco = criarElemento(cartao, 'creditos-bloco');
    criarElemento(bloco, '', 'h2').textContent = t(titulo);
    for (const linha of linhas) criarElemento(bloco, '', 'span').textContent = t(linha);
  }
  return {
    mostrar(): void {
      tela.hidden = false;
      fundo.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
