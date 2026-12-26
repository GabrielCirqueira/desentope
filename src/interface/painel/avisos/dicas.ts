// Embaixo, no centro: uma dica por vez, com a tecla desenhada.
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { criarChave } from '#interface/pecas/tecla';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { type Dica, pegarConvite, pegarDicaAtiva } from '#regras/pedidos/dicas';
import { type ChaveDoTexto, t } from '#textos/textos';

/** As teclas de cada dica; duas viram "1 a 4". */
const CHAVES: Record<Dica | 'skip' | 'slow', readonly ChaveDoTexto[]> = {
  wipe: ['key.click'],
  run: ['key.run'],
  pile: ['key.click'],
  big: ['key.click'],
  drain: ['key.click'],
  sell: [],
  buy: ['key.first', 'key.last'],
  collection: ['key.pause'],
  repair: ['key.interact'],
  shop: ['key.interact'],
  request: ['key.interact'],
  rake: [],
  cida: [],
  hook: [],
  area: [],
  skip: ['key.interact'],
  slow: [],
};

export function criarDicas(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'dica');
  caixa.hidden = true;
  let mostrado: keyof typeof CHAVES | null = null;
  let lentoRestante = 0;
  let ligado = true;

  const desenhar = (dica: keyof typeof CHAVES): void => {
    caixa.replaceChildren();
    for (const [indice, chave] of CHAVES[dica].entries()) {
      if (indice > 0) criarElemento(caixa, 'no-teclado', 'span').textContent = t('key.range');
      criarChave(caixa, chave);
    }
    // No controle, comprar começa abrindo os cartões.
    if (dica === 'buy') criarElemento(caixa, 'tecla no-controle', 'span').textContent = t('pad.x');
    criarElemento(caixa, '', 'span').textContent = t(`hint.${dica}`);
  };

  return {
    definirLigado(valor: boolean): void {
      ligado = valor;
      if (valor) return;
      caixa.hidden = true;
      mostrado = null;
    },
    /** O jogo ficou pesado: a dica toma o lugar das outras por um tempo. */
    avisarLento(): void {
      lentoRestante = PAINEL.dicaLentaEmSegundos;
    },
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      lentoRestante -= segundos;
      if (!ligado) return;
      // As outras ações aparecem embaixo da mira.
      const licao = pegarConvite(estado) === 'skip' ? 'skip' : pegarDicaAtiva(estado);
      const proximo = lentoRestante > 0 ? 'slow' : licao;
      if (proximo === mostrado) return;
      mostrado = proximo;
      caixa.hidden = !proximo;
      if (proximo) desenhar(proximo);
    },
  };
}
