// O texto embaixo da mira: o que é e o que falta para usar.

import { BARRA_DE_FERRAMENTAS } from '#configuracao/ferramentas/comum/barra';
import { PAINEL } from '#configuracao/painel/painel';
import type { Acao } from '#interface/painel/mira/acao-da-reabertura';
import { escolherAcao } from '#interface/painel/mira/acoes-da-mira';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { criarChave } from '#interface/pecas/tecla';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** Embaixo da mira: a tecla e o que ela faz. */
export function criarRotuloDoAlvo(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'acao');
  const tecla = criarElemento(caixa, 'acao-tecla', 'span');
  const trava = criarElemento(caixa, 'acao-cadeado', 'img') as HTMLImageElement;
  trava.src = 'icons/ui-lock.svg';
  trava.alt = '';
  const icone = criarElemento(caixa, 'acao-icone', 'img') as HTMLImageElement;
  icone.alt = '';
  const rotulo = criarElemento(caixa, 'acao-texto', 'span');
  const barra = criarElemento(caixa, 'acao-barra', 'span');
  const cheio = criarElemento(barra, '', 'span');
  caixa.hidden = true;
  /** Escreve a faixa inteira: a tecla, o cadeado, o desenho e o texto. */
  function desenhar(acao: Acao): void {
    tecla.hidden = !acao.chave && !acao.chaveDoLugar;
    tecla.replaceChildren();
    if (acao.chave) criarChave(tecla, acao.chave);
    if (acao.chaveDoLugar) criarElemento(tecla, 'tecla', 'span').textContent = acao.chaveDoLugar;
    trava.hidden = !acao.preso;
    icone.hidden = !acao.icone;
    if (acao.icone) icone.src = `${BARRA_DE_FERRAMENTAS.pastaDoIcone}/${acao.icone}.webp`;
    rotulo.textContent = acao.texto;
    barra.hidden = acao.parte === undefined;
    caixa.classList.toggle('aviso', !acao.chave && !acao.chaveDoLugar);
  }

  let mostrado = '';
  let desde = 0;
  let parteMostrada = -1;
  return {
    atualizar(estado: EstadoDoJogo): void {
      const acao = escolherAcao(estado);
      const proximo = acao ? `${acao.chave}|${acao.icone}|${acao.texto}` : '';
      const agora = performance.now() / 1000;
      if (proximo !== mostrado) {
        mostrado = proximo;
        desde = agora;
        caixa.hidden = true;
        if (!acao) return;
        desenhar(acao);
      }
      const parte = Math.round((acao?.parte ?? 0) * 100);
      if (parte !== parteMostrada) {
        parteMostrada = parte;
        cheio.style.width = `${parte}%`;
      }
      // Só entra depois de um instante no mesmo alvo, para não piscar ao passar por cima.
      if (acao) caixa.hidden = !acao.vivo && agora - desde < PAINEL.atrasoDaAcaoEmSegundos;
    },
  };
}
