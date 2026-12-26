// Ao lado da mira: a barrinha da pá, com a faixa clara onde vale soltar.

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { faixaDaPa, nivelDe } from '#regras/ferramentas/comum/marcos-de-nivel';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const porcentagem = (parte: number): string => `${Math.round(parte * 100)}%`;
/** Quanto a cor de acertou ou errou fica depois de soltar. */
const RESULTADO_EM_SEGUNDOS = 0.45;

export function criarMedidorDaPa(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'barra-pa');
  const bom = criarElemento(caixa, 'zona', 'i');
  const enchimento = criarElemento(caixa, 'carga', 'b');
  caixa.hidden = true;
  let resultadoAte = 0;
  return {
    reagir(evento: EventoDoJogo): void {
      if (evento.type !== 'shovelThrown') return;
      resultadoAte = performance.now() + RESULTADO_EM_SEGUNDOS * 1000;
      caixa.dataset.resultado = evento.quality;
      enchimento.style.height = porcentagem(evento.carga);
    },
    atualizar(estado: EstadoDoJogo): void {
      const { cargaDaPa } = estado.gesto;
      const mostrando = performance.now() < resultadoAte;
      caixa.hidden = estado.ferramentas.segurado !== 'shovel' || (cargaDaPa === 0 && !mostrando);
      if (cargaDaPa === 0) return;
      delete caixa.dataset.resultado;
      const { from, to: ate } = faixaDaPa(nivelDe(estado, 'shovel'));
      bom.style.bottom = porcentagem(from);
      bom.style.height = porcentagem(ate - from);
      const dentro = cargaDaPa >= from && cargaDaPa <= ate;
      caixa.classList.toggle('na-faixa', dentro);
      enchimento.style.height = porcentagem(cargaDaPa);
    },
  };
}
