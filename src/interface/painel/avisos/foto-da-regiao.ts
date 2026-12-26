// O antes e depois da região limpa, embaixo da faixa com o nome dela, por alguns segundos.
import { FINAL } from '#configuracao/final/cena-final';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { type ChaveDoTexto, t } from '#textos/textos';

export function criarFotoDaRegiao(pai: HTMLElement) {
  const cartao = criarElemento(pai, 'faixa-foto');
  cartao.hidden = true;
  const linha = criarElemento(cartao, 'faixa-foto-par');
  const lado = (rotulo: ChaveDoTexto): HTMLImageElement => {
    const figura = criarElemento(linha, '', 'figure');
    const imagem = criarElemento(figura, '', 'img') as HTMLImageElement;
    imagem.alt = t(rotulo);
    criarElemento(figura, '', 'figcaption').textContent = t(rotulo);
    return imagem;
  };
  const antes = lado('result.before');
  const depois = lado('result.after');
  let cronometro: number | undefined;
  return (images: { antes: string; depois: string }): void => {
    antes.src = images.antes;
    depois.src = images.depois;
    cartao.hidden = false;
    window.clearTimeout(cronometro);
    cronometro = window.setTimeout(() => {
      cartao.hidden = true;
    }, FINAL.fotoEmSegundos * 1000);
  };
}
