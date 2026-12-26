// Os achados no alto à direita: raro e conquista, até dois de cada vez.
import { CONQUISTAS, type CodigoDaConquista } from '#configuracao/conquistas/conquistas';
import { PAINEL } from '#configuracao/painel/painel';
import { type IdDoRaro, RAROS } from '#configuracao/raros/raros';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { t } from '#textos/textos';

// Selo de art/design/telas/HudPecas.html.
const SELO =
  '<svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="33" fill="#FFC629" stroke="#14264D" stroke-width="5"/><path d="m22 39 11 11 21-24" fill="none" stroke="#14264D" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

interface Achar {
  imagem: string | null;
  tipo: string;
  nome: string;
  quantidade: string;
}

function criarCartao(pai: HTMLElement, achar: Achar): HTMLElement {
  const cartao = criarElemento(pai, 'achado');
  if (achar.imagem) {
    const imagem = document.createElement('img');
    imagem.src = achar.imagem;
    imagem.alt = '';
    cartao.append(imagem);
  } else cartao.innerHTML = SELO;
  const texto = criarElemento(cartao, '', 'span');
  criarElemento(texto, '', 'span').textContent = achar.tipo;
  criarElemento(texto, '', 'b').textContent = achar.nome;
  criarElemento(texto, '', 'span').textContent = achar.quantidade;
  return cartao;
}

export function criarAchados(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'achados');
  caixa.setAttribute('role', 'status');
  const esperando: Achar[] = [];
  const mostrado: { cartao: HTMLElement; restante: number }[] = [];
  return {
    raro(id: IdDoRaro, achado: number, total: number = RAROS.length): void {
      esperando.push({
        imagem: `/icons/3d/rares/${id}.webp`,
        tipo: t('find.rare'),
        nome: t(`rare.${id}`),
        quantidade: t('find.count', { done: achado, total }),
      });
    },
    conquista(codigo: CodigoDaConquista, pronto: number): void {
      esperando.push({
        imagem: null,
        tipo: t('find.achievement'),
        nome: t(`achievement.${codigo}`),
        quantidade: t('find.count', { done: pronto, total: CONQUISTAS.length }),
      });
    },
    atualizar(segundos: number): void {
      for (const [indice, item] of [...mostrado.entries()].reverse()) {
        item.restante -= segundos;
        if (item.restante > 0) continue;
        item.cartao.remove();
        mostrado.splice(indice, 1);
      }
      while (segundos > 0 && mostrado.length < PAINEL.achadosMostrados) {
        const achar = esperando.shift();
        if (!achar) return;
        mostrado.push({ cartao: criarCartao(caixa, achar), restante: PAINEL.segundosParaAchar });
      }
    },
  };
}
