// Cria a lista de alvos de uma região.

import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const esvaziarAlvo = (
  indice: number,
  tipo: TipoDoAlvo,
  area: number,
  material: IdDoMaterial,
  pecas: number,
): Alvo => ({
  indice,
  tipo,
  area,
  material,
  model: null,
  x: 0,
  y: 0,
  z: 0,
  rotationY: 0,
  boias: false,
  emPe: false,
  pecasRestantes: pecas,
  pecas,
  dano: 0,
  lavagem: 0,
});

/** Divide `total` em `parts` partes, as primeiras com uma peça a mais se não fechar. */
function dividir(total: number, partes: number): number[] {
  return Array.from(
    { length: partes },
    (_, i) => Math.floor(total / partes) + (i < total % partes ? 1 : 0),
  );
}

/** Todos os alvos da partida, na ordem: por área, ralo, grandes, montes, sujeiras, soltos. */
export function criarAlvos(dados: DadosDaRegiao): Alvo[] {
  const alvos: Alvo[] = [];
  const acrescentar = (tipo: TipoDoAlvo, area: number, pecas: number): void => {
    const material = dados.areas[area]?.id ?? 'leaves';
    alvos.push(esvaziarAlvo(alvos.length, tipo, area, material, pecas));
  };
  for (const [area, regras] of dados.areas.entries()) {
    acrescentar('drain', area, regras.pecasPorRalo);
    for (let i = 0; i < regras.quantidadeDeGrandes; i++)
      acrescentar('big', area, regras.pecasPorGrande);
    for (const pecas of dividir(regras.pecasDoMonte, regras.montes))
      acrescentar('pile', area, pecas);
    for (let i = 0; i < regras.quantidadeDeSujeiras; i++)
      acrescentar('dirt', area, regras.pecasPorSujeira);
    for (let i = 0; i < regras.quantidadeDeSoltos; i++) acrescentar('loose', area, 1);
  }
  return alvos;
}
