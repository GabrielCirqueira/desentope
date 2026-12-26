// O rodo atravessa a foto da praça conforme o carregamento anda (art/design/telas/Carregando.html).

import { criarAviso } from '#interface/painel/avisos/aviso-de-qualidade';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { t } from '#textos/textos';

export interface TelaCarregando {
  definirProgresso(proporcao: number): void;
  /** Não carregou: tentar de novo ou, no programa, sair. */
  falhar(arquivo: string, sair: (() => void) | null): void;
  tirar(): void;
}

const DICAS = ['loading.tip1', 'loading.tip2', 'loading.tip3'] as const;

function criarImagem(pai: HTMLElement, origem: string, className = ''): void {
  const imagem = criarElemento(pai, className, 'img') as HTMLImageElement;
  imagem.src = `/ui/${origem}.webp`;
  imagem.alt = '';
}

/** O quadro de baixo: a porcentagem, o rodo que é barra e a dica. */
function criarSituacao(raiz: HTMLElement) {
  const cartao = criarElemento(raiz, 'carregando-cartao');
  const porcentagem = criarElemento(cartao, 'carregando-porcentagem');
  const coluna = criarElemento(cartao, 'carregando-coluna');
  const enchimento = criarElemento(criarElemento(coluna, 'barra'), '', 'i');
  const ponta = criarElemento(coluna, 'carregando-dica');
  return { porcentagem, enchimento, ponta };
}

export function criarTelaCarregando(pai: HTMLElement): TelaCarregando {
  const raiz = criarElemento(pai, 'carregando');
  criarImagem(raiz, 'alto-limpo', 'carregando-foto');
  criarImagem(criarElemento(raiz, 'carregando-sujo'), 'alto-sujo', 'carregando-foto');
  criarImagem(criarElemento(raiz, 'carregando-pingos'), 'pingos');
  criarImagem(raiz, 'rodo', 'carregando-rodo');
  const { porcentagem, enchimento, ponta } = criarSituacao(raiz);
  let mostrado = -1;

  const definirProgresso = (proporcao: number): void => {
    // A barra nunca volta.
    const valor = Math.round(Math.max(mostrado, Math.min(1, proporcao) * 100));
    if (valor === mostrado) return;
    mostrado = valor;
    raiz.style.setProperty('--feito', String(valor));
    porcentagem.textContent = t('hud.percent', { porcentagem: valor });
    enchimento.style.width = `${valor}%`;
    ponta.textContent = t(DICAS[Math.min(DICAS.length - 1, Math.floor(valor / 34))] ?? DICAS[0]);
  };
  definirProgresso(0);

  return {
    definirProgresso,
    falhar(arquivo, sair) {
      // O nome do arquivo fica no registro: ajuda quem for consertar.
      console.warn(t('loading.failed', { arquivo }));
      criarAviso(pai, {
        titulo: 'notice.failed.title',
        texto: t('notice.failed.text'),
        botoes: [
          { rotulo: 'notice.retry', run: () => window.location.reload() },
          ...(sair ? [{ rotulo: 'menu.quit' as const, run: sair }] : []),
        ],
      });
    },
    tirar() {
      raiz.remove();
    },
  };
}
