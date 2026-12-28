// O lado direito da barraca: o escolhido, grande, com o antes e o depois e o botão de comprar.

import { SETA } from '#interface/pecas/cartao-de-melhoria';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro } from '#interface/pecas/formatar';
import type { ItemDaLoja } from '#interface/telas/barraca/artigos';
import { type ChaveDoTexto, t } from '#textos/textos';

const preco = (valor: number): string => t('hud.money', { valor: formatarDinheiro(valor) });

function textoDoBotao(item: ItemDaLoja, dinheiro: number): string {
  if (item.fechado) return item.fechado.frase;
  if (item.custo === null) return t(item.temMais ? 'shop.maxHere' : 'shop.max');
  if (dinheiro < item.custo) return t('stall.lacking', { preco: preco(item.custo - dinheiro) });
  return t(item.possuido ? 'stall.upgrade' : 'stall.buy', { preco: preco(item.custo) });
}

/** Nome, para que serve e o que tira; do que está longe, nada disso se conta ainda. */
function palavrasDo(item: ItemDaLoja): [string, string, string] {
  if (item.fechado?.longe) return [t('stall.later'), '', ''];
  const que = t(`stall.${item.id}.for` as ChaveDoTexto);
  return [item.nome, t(`stall.${item.id}` as ChaveDoTexto), t('stall.use', { que })];
}

export function criarDetalheDaLoja(pai: HTMLElement, aoComprar: () => void) {
  const caixa = criarElemento(pai, 'escolhido');
  const topo = criarElemento(caixa, 'escolhido-topo');
  const imagem = criarElemento(topo, '', 'img') as HTMLImageElement;
  imagem.alt = '';
  const palavras = criarElemento(topo, 'escolhido-textos');
  const nome = criarElemento(palavras, '', 'h2');
  const sobre = criarElemento(palavras, '', 'p');
  const uso = criarElemento(palavras, 'serve', 'p');
  const meio = criarElemento(caixa, 'escolhido-nivel');
  const nivel = criarElemento(meio, '', 'span');
  const enchimento = criarElemento(criarElemento(meio, 'barra'), '', 'i');
  const marco = criarElemento(meio, 'marco', 'p');
  const efeito = criarElemento(caixa, 'efeito');
  const comprar = criarElemento(caixa, 'comprar', 'button') as HTMLButtonElement;
  comprar.type = 'button';
  comprar.addEventListener('click', aoComprar);

  const escreverEfeito = (item: ItemDaLoja): void => {
    efeito.replaceChildren();
    criarElemento(efeito, '', 'span').textContent = `${t(`stall.${item.id}.row` as ChaveDoTexto)}:`;
    criarElemento(efeito, item.proximo ? '' : 'depois', 'span').textContent = item.agora;
    if (!item.proximo) return;
    efeito.insertAdjacentHTML('beforeend', SETA);
    criarElemento(efeito, 'depois', 'b').textContent = item.proximo;
  };

  return {
    comprarDoFoco: () => comprar.focus(),
    atualizar(item: ItemDaLoja, dinheiro: number): void {
      imagem.src = item.imagem;
      caixa.classList.toggle('nao-tem', !item.possuido);
      caixa.classList.toggle('longe', item.fechado?.longe ?? false);
      [nome.textContent, sobre.textContent, uso.textContent] = palavrasDo(item);
      meio.hidden = item.fechado !== null;
      efeito.hidden = item.fechado !== null;
      nivel.textContent = item.possuido
        ? t('shop.level', { nivel: item.nivel, maximo: item.nivelMaximo })
        : t('stall.missing');
      enchimento.style.width = `${(item.nivel / item.nivelMaximo) * 100}%`;
      marco.textContent = item.marco ?? '';
      marco.hidden = item.marco === null;
      escreverEfeito(item);
      comprar.textContent = textoDoBotao(item, dinheiro);
      const pode = !item.fechado && item.custo !== null && dinheiro >= item.custo;
      comprar.classList.toggle('pode', pode);
    },
    comemorar(): void {
      caixa.classList.remove('comprou');
      // Força o navegador a recomeçar a animação.
      void caixa.offsetWidth;
      caixa.classList.add('comprou');
    },
  };
}
