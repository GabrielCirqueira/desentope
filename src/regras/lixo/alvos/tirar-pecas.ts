// Tirar peças de um alvo: quanto o golpe paga, para onde elas vão e quem avisa.

import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { MONTE, REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { valorDaPeca, venderPecas } from '#regras/comercio/venda';
import { espacoDoCarrinho, guardarColetado } from '#regras/feira/carga-do-carrinho';
import { espacoDoRastelo, porEmRastelo } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import { type Alvo, dinheiroDaPeca, ehDesabou, type Potencia } from '#regras/lixo/alvos/alvo';
import { terminarAlvo } from '#regras/lixo/alvos/terminar-alvo';
import { pegarEspacoLivre, porEmMochila } from '#regras/lixo/mochila/mochila';
import { pagarCentavos } from '#regras/lodo/escovao/pagar-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

// Folga para a divisão não perder uma peça por erro de ponto flutuante.
const EPSILON = 1e-9;

/** Quantas levas já caíram do monte. */
function quedasDe(alvo: Alvo): number {
  if (alvo.tipo !== 'pile' || alvo.pecasRestantes === 0) return 0;
  return Math.floor((1 - alvo.pecasRestantes / alvo.pecas) * MONTE.quedas);
}

/** Quantas peças o dano paga e o lugar na mochila comporta. */
function contarQuebravel(
  alvo: Alvo,
  dano: number,
  resistencia: number,
  espaco: number,
  emUmaVez = 1,
): number {
  const quebravel =
    resistencia === 0 ? alvo.pecasRestantes : Math.floor(dano / resistencia + EPSILON);
  const mais = Math.min(espaco, alvo.pecasRestantes);
  // Ainda não dá para o punhado todo: o dano espera, e elas saem juntas.
  return quebravel < Math.min(emUmaVez, mais) ? 0 : Math.min(quebravel, mais);
}

/** Quantas peças ainda cabem: no rastelo, na mochila (com o carrinho) ou, sem mochila, todas. */
function espacoPara(
  estado: EstadoDoJogo,
  alvo: Alvo,
  potencia: Potencia,
  rastelando: boolean,
): number {
  if (rastelando) return espacoDoRastelo(estado);
  if (potencia.paraCacamba || !REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos) return alvo.pecasRestantes;
  return pegarEspacoLivre(estado, potencia.capacidade) + espacoDoCarrinho(estado);
}

/** Peça de monte lavado paga um pouco mais, na hora. */
function pagarLavado(estado: EstadoDoJogo, alvo: Alvo, quantidade: number): void {
  if (alvo.lavagem < 1) return;
  pagarCentavos(estado, quantidade * valorDaPeca(estado, alvo.area) * GESTOS.hose.bonusLavado);
}

/** Para onde vão as peças que saíram: o rastelo, a mochila ou, sem mochila, direto em dinheiro. */
function manterPecas(
  estado: EstadoDoJogo,
  alvo: Alvo,
  quantidade: number,
  rastelando: boolean,
): void {
  if (rastelando) porEmRastelo(estado, alvo.area, quantidade);
  else if (REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos) {
    guardarColetado(estado, alvo.area, quantidade, (area, pecas) =>
      porEmMochila(estado, area, pecas),
    );
  } else estado.dinheiro += Math.round(quantidade * dinheiroDaPeca(dadosDe(estado), alvo));
}

/** O monte que passou de um degrau de queda avisa. */
function relatarQueda(alvo: Alvo, antes: number, eventos: EventoDoJogo[]): void {
  const leva = quedasDe(alvo);
  if (leva <= antes) return;
  eventos.push({ type: 'monteCaiu', alvo: alvo.indice, leva, desabou: ehDesabou(alvo) });
}

/**
 * Único lugar onde um alvo leva dano. Tira o que o dano paga e cabe na mochila; a sobra de dano
 * fica no próprio alvo. Devolve quantas peças saíram.
 */
export function aplicarDano(
  estado: EstadoDoJogo,
  indice: number,
  potencia: Potencia,
  eventos: EventoDoJogo[],
): number {
  const alvo = estado.alvos[indice];
  const area = dadosDe(estado).areas[alvo?.area ?? -1];
  if (!alvo || !area || alvo.pecasRestantes === 0) return 0;
  const regras = REGRAS_DO_ALVO[alvo.tipo];
  // Com o rastelo, as folhas grudam nele e só vão para a mochila ao soltar.
  const rastelando =
    estado.ferramentas.segurado === 'rake' && regras.mochilaDosUsos && !potencia.direto;
  const espaco = espacoPara(estado, alvo, potencia, rastelando);
  if (espaco === 0) {
    if (!rastelando) eventos.push({ type: 'mochilaCheia' });
    return 0;
  }
  // Desabado, as peças estão soltas: saem sem dano.
  const resistencia = ehDesabou(alvo) ? 0 : area.resistencia * regras.fatorDaResistencia;
  const dano = alvo.dano + potencia.strength;
  const mais = Math.min(espaco, potencia.mais ?? espaco);
  const quantidade = contarQuebravel(alvo, dano, resistencia, mais, potencia.emUmaVez);
  eventos.push({ type: 'alvoAtingido', alvo: indice });
  // Parado por falta de lugar na mochila: o dano não se acumula além da peça da vez.
  alvo.dano = quantidade > 0 ? Math.max(0, dano - quantidade * resistencia) : dano;
  if (quantidade === 0) return 0;
  const caido = quedasDe(alvo);
  alvo.pecasRestantes -= quantidade;
  const estadoDaArea = estado.areas[alvo.area];
  if (estadoDaArea) estadoDaArea.pecasRestantes -= quantidade * regras.peso;
  if (potencia.paraCacamba) venderPecas(estado, alvo.area, quantidade, eventos);
  else manterPecas(estado, alvo, quantidade, rastelando);
  pagarLavado(estado, alvo, quantidade);
  eventos.push({ type: 'pecaLevada', alvo: indice, area: alvo.area, quantidade });
  relatarQueda(alvo, caido, eventos);
  if (alvo.pecasRestantes === 0) {
    alvo.dano = 0;
    terminarAlvo(estado, alvo, eventos);
  }
  return quantidade;
}

/**
 * Paga de uma vez todas as peças que faltam, sem usar a mochila, e acaba o alvo. É a regra do
 * objeto grande e da sujeira: o dinheiro entra quando termina, nunca aos poucos.
 */
export function pagarInteiro(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): number {
  alvo.dano = 0;
  return pagarPecas(estado, alvo, alvo.pecasRestantes, eventos);
}

/** Tira estas peças e paga na hora, sem usar a mochila. */
export function pagarPecas(
  estado: EstadoDoJogo,
  alvo: Alvo,
  pecas: number,
  eventos: EventoDoJogo[],
): number {
  alvo.pecasRestantes -= pecas;
  estado.dinheiro += Math.round(pecas * dinheiroDaPeca(dadosDe(estado), alvo));
  const estadoDaArea = estado.areas[alvo.area];
  if (estadoDaArea) estadoDaArea.pecasRestantes -= pecas * REGRAS_DO_ALVO[alvo.tipo].peso;
  eventos.push({ type: 'pecaLevada', alvo: alvo.indice, area: alvo.area, quantidade: pecas });
  return pecas;
}
