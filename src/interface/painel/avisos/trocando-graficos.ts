// A plaquinha que aparece enquanto o nível de imagem novo carrega.
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { t } from '#textos/textos';

export function criarPlacaDaTroca(pai: HTMLElement) {
  const placa = criarElemento(pai, 'trocando-graficos');
  placa.setAttribute('role', 'status');
  placa.hidden = true;
  return {
    definirVisivel(visivel: boolean): void {
      placa.textContent = visivel ? t('options.quality.changing') : '';
      placa.hidden = !visivel;
    },
  };
}
