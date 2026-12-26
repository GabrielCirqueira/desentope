// O cartão rápido (E), que se compra sem parar de limpar.
import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import { IMAGENS_DA_MELHORIA } from '#interface/painel/bolso/proximas-melhorias';
import type { ModeloDoCartao } from '#interface/pecas/dados-do-cartao-de-melhoria';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { t } from '#textos/textos';

// A seta "→" não existe na fonte: desenho de art/design/telas/HudCartoes.html.
export const SETA =
  '<svg aria-hidden="true" width="26" height="18" viewBox="0 0 26 18"><path d="M2 9h20M15 2.5l7 6.5-7 6.5" fill="none" stroke="#FFC629" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function criarPartes(cartao: HTMLElement, id: IdDaMelhoria, chave: number) {
  const cabeca = criarElemento(cartao, 'carta-topo', 'span');
  const imagem = criarElemento(cabeca, '', 'img') as HTMLImageElement;
  imagem.src = IMAGENS_DA_MELHORIA[id];
  imagem.alt = '';
  const titulos = criarElemento(cabeca, 'carta-titulo', 'span');
  criarElemento(titulos, '', 'strong').textContent = t(`upgrade.${id}.name`);
  const nivel = criarElemento(titulos, 'carta-nivel', 'span');
  const efeito = criarElemento(cartao, 'carta-efeito', 'span');
  const preco = criarElemento(cartao, 'carta-preco', 'span');
  criarElemento(cartao, '', 'u').textContent = String(chave);
  return { nivel, efeito, preco };
}

function escreverEfeito(elemento: HTMLElement, modelo: ModeloDoCartao): void {
  const [agora, proximo] = modelo.mudanca;
  elemento.textContent = agora;
  if (proximo === undefined) return;
  elemento.insertAdjacentHTML('beforeend', SETA);
  elemento.append(proximo);
}

export function criarCartaoDaMelhoria(
  pai: HTMLElement,
  id: IdDaMelhoria,
  chave: number,
  aoComprar: () => void,
) {
  const cartao = criarElemento(pai, 'carta', 'button') as HTMLButtonElement;
  cartao.type = 'button';
  cartao.addEventListener('click', aoComprar);
  const { nivel, efeito, preco } = criarPartes(cartao, id, chave);
  let mostrado = '';

  return {
    atualizar(modelo: ModeloDoCartao): void {
      const proximo = `${modelo.situacao}|${modelo.nivel}|${modelo.acao}`;
      // Só mexe no HTML quando algo muda.
      if (proximo === mostrado) return;
      mostrado = proximo;
      cartao.dataset.status = modelo.situacao;
      cartao.disabled = modelo.situacao !== 'available';
      const parametros = { nivel: modelo.nivel, maximo: modelo.nivelMaximo };
      nivel.textContent = t('shop.level', parametros);
      escreverEfeito(efeito, modelo);
      preco.textContent = modelo.acao;
    },
    comemorar(): void {
      cartao.classList.remove('carta-comprada');
      // Força o navegador a recomeçar a animação.
      void cartao.offsetWidth;
      cartao.classList.add('carta-comprada');
    },
  };
}
