// O que o nível da ferramenta muda no jeito de usar (config/tool-milestones).

import { GESTOS, type IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { MARCOS, type PorNivel } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** O valor do último marco que o nível já passou, ou 0 antes do primeiro. */
export function noNivel(tabela: PorNivel, nivel: number): number {
  let valor = 0;
  for (const [from, proximo] of tabela) if (nivel >= from) valor = proximo;
  return valor;
}

export const nivelDe = (estado: EstadoDoJogo, ferramenta: IdDaFerramentaDeGari): number =>
  estado.ferramentas.niveis[ferramenta] ?? 1;

/** Os soltos que o rastelo varre: folhas e, do nível 5 em diante, garrafa e papel. */
export function varridasDoRastelo(nivel: number, alvo: Alvo): boolean {
  if (alvo.tipo !== 'loose') return false;
  if (tiraDaFerramenta('rake', alvo)) return true;
  return nivel >= MARCOS.rake.misturaEm && MARCOS.rake.mistura.includes(alvo.material);
}

const faixa = { from: 0, to: 0 };

/** A faixa clara da pá neste nível, de 0 a 1 da carga. */
export function faixaDaPa(nivel: number): Readonly<typeof faixa> {
  const maisLargo = noNivel(MARCOS.shovel.maisLargoFaixa, nivel);
  faixa.from = GESTOS.shovel.bomDe - maisLargo;
  faixa.to = GESTOS.shovel.bomPara + maisLargo;
  return faixa;
}

/** Quantas peças o gancho prende neste nível. */
export const pecasDoGancho = (nivel: number): number => noNivel(MARCOS.hook.pecas, nivel);
