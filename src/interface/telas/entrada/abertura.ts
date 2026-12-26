// A abertura: qualquer tecla, clique ou botão do controle. É o toque que libera o som.

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { t } from '#textos/textos';

function criarArte(tela: HTMLElement, origem: string, className: string, alt = ''): void {
  const imagem = criarElemento(tela, className, 'img') as HTMLImageElement;
  imagem.src = `/ui/${origem}.webp`;
  imagem.alt = alt;
}

export function criarTitulo(pai: HTMLElement, aoComecar: () => void) {
  const tela = criarElemento(pai, 'title-screen');
  tela.hidden = true;
  criarArte(tela, 'capa-alta', 'title-photo');
  criarArte(tela, 'pingos', 'title-drips');
  criarArte(tela, 'logo', 'title-logo', t('game.title'));
  const botao = criarElemento(tela, 'placa amarela fixa title-press', 'button');
  criarElemento(botao, '', 'span').textContent = t('title.press');
  criarElemento(tela, 'title-note').textContent = t('title.headphones');
  let consultando = 0;

  const comecar = (evento?: Event): void => {
    if (tela.hidden) return;
    // Sem isto a mesma tecla apertaria o botão do menu que aparece.
    evento?.preventDefault();
    aoComecar();
  };
  window.addEventListener('keydown', comecar);
  tela.addEventListener('click', comecar);
  const consultar = (): void => {
    const controles = navigator.getGamepads?.() ?? [];
    if (controles.some((controle) => controle?.buttons.some((b) => b.pressed))) comecar();
    else consultando = requestAnimationFrame(consultar);
  };

  return {
    mostrar(): void {
      tela.hidden = false;
      consultar();
    },
    esconder(): void {
      tela.hidden = true;
      cancelAnimationFrame(consultando);
    },
  };
}
