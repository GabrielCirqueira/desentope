// "Começar do zero?" (art/design/telas/NovaFaxina.html).

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { type ChaveDoTexto, t } from '#textos/textos';

function criarBotao(
  pai: HTMLElement,
  estilo: string,
  rotulo: ChaveDoTexto,
  aoClique: () => void,
): HTMLButtonElement {
  const botao = criarElemento(pai, `placa fixa centro ${estilo}`, 'button') as HTMLButtonElement;
  botao.type = 'button';
  criarElemento(botao, '', 'span').textContent = t(rotulo);
  botao.addEventListener('click', aoClique);
  return botao;
}

export function criarConfirmar(pai: HTMLElement, aoAceitar: () => void, aoCancelar: () => void) {
  const tela = criarElemento(pai, 'screen confirm-screen');
  tela.hidden = true;
  const cartao = criarElemento(tela, 'quadro confirm-card');
  criarElemento(cartao, 'titulo confirm-title', 'h1').textContent = t('confirm.title');
  const pergunta = criarElemento(cartao, 'confirm-question', 'p');
  criarElemento(cartao, 'confirm-loss', 'p').textContent = t('confirm.loss');
  const linha = criarElemento(cartao, 'confirm-buttons');
  const manter = criarBotao(linha, 'amarela confirm-keep', 'confirm.cancel', aoCancelar);
  const queda = criarBotao(linha, 'confirm-drop', 'confirm.accept', aoAceitar);
  criarElemento(queda, 'lama', 'span').append(document.createElement('img'));
  return {
    mostrar(limpoEmPorcentagem: number): void {
      pergunta.textContent = t('confirm.question', { porcentagem: limpoEmPorcentagem });
      tela.hidden = false;
      // O foco começa em quem não apaga nada.
      manter.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
