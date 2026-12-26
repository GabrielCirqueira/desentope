// A mochila no painel.
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { pegarQuantidadeDeMochilas } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

/** A mochila, embaixo à esquerda. Aparece na primeira peça recolhida. */
export function criarMochila(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'chapa mochila');
  const imagem = document.createElement('img');
  imagem.src = '/icons/3d/upgrades/backpack.webp';
  imagem.alt = t('upgrade.backpack.name');
  caixa.append(imagem);
  const coluna = criarElemento(caixa, '');
  const linha = criarElemento(coluna, '', 'strong');
  const quantia = criarTexto(linha, '', 'span');
  const total = criarTexto(linha, '', 'small');
  const enchimento = criarElemento(criarElemento(coluna, 'barra'), '', 'i');
  let mostrado = '';
  return {
    atualizar(estado: EstadoDoJogo): void {
      const quantidade = pegarQuantidadeDeMochilas(estado);
      const nivel = estado.niveis.backpack;
      caixa.hidden = quantidade === 0 && nivel === 0 && estado.numeros.vendas === 0;
      const proximo = `${quantidade}|${nivel}`;
      if (proximo === mostrado) return;
      mostrado = proximo;
      const { capacidade } = pegarNumerosDe(estado);
      const cheio = quantidade >= capacidade;
      quantia.set(cheio ? t('hud.full') : String(quantidade));
      total.set(cheio ? '' : t('hud.ofTotal', { capacidade }));
      enchimento.style.width = `${Math.min(100, (quantidade / capacidade) * 100)}%`;
      // A classe entra uma vez ao encher: o balanço toca uma vez só.
      caixa.classList.toggle('cheia', cheio);
    },
  };
}
