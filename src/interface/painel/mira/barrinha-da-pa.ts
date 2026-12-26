// Ao lado da mira: a barrinha da pá e do tranco do gancho, com a faixa clara onde vale soltar.

import { TRANCO } from '#configuracao/ferramentas/gancho/tranco';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { faixaDaPa, nivelDe } from '#regras/ferramentas/comum/marcos-de-nivel';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** O que está enchendo agora: a pá, ou a corda do gancho num objeto grande. */
const cargaDe = (estado: EstadoDoJogo): number =>
  estado.ferramentas.segurado === 'hook' ? estado.hook.carga : estado.gesto.cargaDaPa;

const faixaDe = (estado: EstadoDoJogo): { from: number; to: number } =>
  estado.ferramentas.segurado === 'hook'
    ? { from: TRANCO.bomDe, to: TRANCO.bomPara }
    : faixaDaPa(nivelDe(estado, 'shovel'));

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
      if (evento.type !== 'paJogada' && evento.type !== 'trancoDado') return;
      resultadoAte = performance.now() + RESULTADO_EM_SEGUNDOS * 1000;
      caixa.dataset.resultado = evento.qualidade;
      enchimento.style.height = porcentagem(evento.carga);
    },
    atualizar(estado: EstadoDoJogo): void {
      const carga = cargaDe(estado);
      const { segurado } = estado.ferramentas;
      const mostrando = performance.now() < resultadoAte;
      caixa.hidden = (segurado !== 'shovel' && segurado !== 'hook') || (carga === 0 && !mostrando);
      if (carga === 0) return;
      delete caixa.dataset.resultado;
      const { from, to: ate } = faixaDe(estado);
      bom.style.bottom = porcentagem(from);
      bom.style.height = porcentagem(ate - from);
      const dentro = carga >= from && carga <= ate;
      caixa.classList.toggle('na-faixa', dentro);
      enchimento.style.height = porcentagem(carga);
    },
  };
}
