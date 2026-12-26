// O menu por cima da praça que se limpa (art/design/telas/Main.html e MenuPrimeira.html).

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { criarLimpezaDoMenu } from '#interface/telas/menu/praca-que-se-limpa';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface TratadoresDoMenu {
  aoContinuar(): void;
  aoNovoJogo(): void;
  aoProgresso(): void;
  aoAjuda(): void;
  aoOpcoes(): void;
  aoCreditos(): void;
  /** Só no programa instalado; no navegador, o botão não existe. */
  aoSair: (() => void) | null;
}

export interface DesenhoDoMenu {
  podeContinuar: boolean;
  limpoEmPorcentagem: number;
  /** Vindo do jogo, a praça do menu está suja outra vez. */
  fresco: boolean;
}

export const ICONE_DA_PARTIDA =
  '<svg width="38" height="44" viewBox="0 0 38 44" aria-hidden="true"><path d="M5 4.5 34 22 5 39.5Z" fill="#14264D" stroke="#14264D" stroke-width="5" stroke-linejoin="round"/></svg>';

function criarPlaca(
  pai: HTMLElement,
  estilo: string,
  rotulo: ChaveDoTexto,
  aoClique: () => void,
): HTMLButtonElement {
  const botao = criarElemento(pai, `placa ${estilo}`, 'button') as HTMLButtonElement;
  botao.type = 'button';
  criarElemento(botao, '', 'span').textContent = t(rotulo);
  criarElemento(botao, 'lama', 'span').append(document.createElement('img'));
  botao.addEventListener('click', aoClique);
  return botao;
}

/** O botão grande: Continuar ou Começar, com o quanto já foi feito. */
function criarPrincipal(pai: HTMLElement, aoClique: () => void) {
  const botao = criarElemento(pai, 'placa amarela grande', 'button') as HTMLButtonElement;
  botao.type = 'button';
  const texto = criarElemento(botao, '', 'span');
  const rotulo = criarElemento(texto, '', 'span');
  const detalhe = criarElemento(texto, '', 'small');
  botao.insertAdjacentHTML('beforeend', ICONE_DA_PARTIDA);
  botao.addEventListener('click', aoClique);
  return { button: botao, rotulo, detalhe };
}

function criarNav(tela: HTMLElement, tratadores: TratadoresDoMenu) {
  const nav = criarElemento(tela, 'menu-botoes', 'nav');
  const principal = criarPrincipal(nav, tratadores.aoContinuar);
  const recomecar = criarPlaca(nav, 'menu-nova', 'menu.newGame', tratadores.aoNovoJogo);
  const progresso = criarPlaca(nav, 'menu-progresso', 'menu.progress', tratadores.aoProgresso);
  criarPlaca(nav, 'menu-ajuda', 'menu.help', tratadores.aoAjuda);
  criarPlaca(nav, 'menu-opcoes', 'menu.options', tratadores.aoOpcoes);
  if (tratadores.aoSair) criarPlaca(nav, 'menu-sair', 'menu.quit', tratadores.aoSair);
  return { nav, principal, recomecar, progresso };
}

export function criarMenu(pai: HTMLElement, tratadores: TratadoresDoMenu) {
  const tela = criarElemento(pai, 'tela-do-menu');
  tela.hidden = true;
  const limpeza = criarLimpezaDoMenu(tela);
  criarElemento(tela, 'menu-poste');
  const frente = criarElemento(tela, 'menu-frente');
  const logo = criarElemento(frente, 'menu-placa', 'img') as HTMLImageElement;
  logo.src = '/ui/logo.webp';
  logo.alt = t('game.title');
  const { nav, principal, recomecar, progresso } = criarNav(frente, tratadores);
  const canto = criarElemento(frente, 'menu-canto');
  const creditos = criarElemento(canto, 'menu-ficha', 'button') as HTMLButtonElement;
  creditos.type = 'button';
  creditos.textContent = t('credits.title');
  creditos.addEventListener('click', tratadores.aoCreditos);
  criarElemento(canto, 'menu-ficha', 'span').textContent = t('menu.wipe');

  const escrever = (desenho: DesenhoDoMenu): void => {
    const { podeContinuar, limpoEmPorcentagem } = desenho;
    principal.rotulo.textContent = t(podeContinuar ? 'menu.continue' : 'menu.start');
    principal.detalhe.textContent = podeContinuar
      ? t('menu.cleanShare', { porcentagem: limpoEmPorcentagem })
      : t('menu.waiting');
    recomecar.hidden = !podeContinuar;
    progresso.hidden = !podeContinuar;
    nav.classList.toggle('first', !podeContinuar);
  };

  return {
    mostrar(desenho: DesenhoDoMenu): void {
      escrever(desenho);
      if (desenho.fresco) limpeza.zerar();
      tela.classList.add('tela');
      tela.hidden = false;
      frente.hidden = false;
      limpeza.comecar();
      principal.button.focus();
    },
    esconder(): void {
      tela.hidden = true;
      tela.classList.remove('tela');
      limpeza.parar();
    },
    /** Por baixo das telas abertas pelo menu fica só a foto, como a pessoa a deixou. */
    manterFundo(): void {
      tela.hidden = false;
      frente.hidden = true;
      limpeza.parar();
    },
  };
}
