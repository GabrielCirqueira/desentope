// O lado direito da barraca: o escolhido, grande, com o antes e o depois e o botão de comprar.

import { SETA } from '#interface/pecas/cartao-de-melhoria';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro } from '#interface/pecas/formatar';
import type { ItemDaLoja } from '#interface/telas/barraca/artigos';
import { type ChaveDoTexto, t } from '#textos/textos';

const preco = (valor: number): string => t('hud.money', { valor: formatarDinheiro(valor) });

function textoDoBotao(item: ItemDaLoja, dinheiro: number): string {
  if (item.custo === null) return item.limite;
  if (dinheiro < item.custo) return t('stall.lacking', { preco: preco(item.custo - dinheiro) });
  return t(item.possuido ? 'stall.upgrade' : 'stall.buy', { preco: preco(item.custo) });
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
  const extra = criarElemento(caixa, 'extra', 'p');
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
      nome.textContent = item.nome;
      sobre.textContent = t(`stall.${item.id}` as ChaveDoTexto);
      uso.textContent = t('stall.use', { que: t(`stall.${item.id}.for` as ChaveDoTexto) });
      nivel.textContent = item.possuido
        ? t('shop.level', { nivel: item.nivel, maximo: item.nivelMaximo })
        : t('stall.missing');
      enchimento.style.width = `${(item.nivel / item.nivelMaximo) * 100}%`;
      marco.textContent = item.marco ?? '';
      marco.hidden = item.marco === null;
      escreverEfeito(item);
      extra.replaceChildren();
      for (const linha of [item.extra, item.comparacao])
        if (linha) criarElemento(extra, '', 'span').textContent = linha;
      extra.hidden = !item.extra && !item.comparacao;
      comprar.textContent = textoDoBotao(item, dinheiro);
      comprar.classList.toggle('pode', item.custo !== null && dinheiro >= item.custo);
    },
    comemorar(): void {
      caixa.classList.remove('comprou');
      // Força o navegador a recomeçar a animação.
      void caixa.offsetWidth;
      caixa.classList.add('comprou');
    },
  };
}
