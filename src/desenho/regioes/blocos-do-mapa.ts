// Separa as peças do mapa em blocos e as põe no lugar.

import type { Matrix4 } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import {
  BLOCO_DO_MAPA_EM_METROS,
  type ItemDoMapa,
  SEM_GRUPO_MODELOS,
} from '#configuracao/regioes/mapa';

export const ehSemGrupo = (modelo: NomeDoModelo): boolean =>
  (SEM_GRUPO_MODELOS as readonly NomeDoModelo[]).includes(modelo);

const PREDIO = /^building-/;
const ehAlto = (modelo: NomeDoModelo): boolean => /building|tree|palm/.test(modelo);

/**
 * No nível Leve o bloco se parte em quem faz sombra (prédio e árvore) e o resto, e nada dele
 * aparece no reflexo da água, que fica com o céu e os prédios ao longe.
 */
export function dividirPorDetalhe(
  bloco: readonly ItemDoMapa[],
  todos: boolean,
): { items: readonly ItemDoMapa[]; lancamentos: boolean }[] {
  if (todos) return [{ items: bloco, lancamentos: true }];
  return [
    { items: bloco.filter((item) => ehAlto(item.model)), lancamentos: true },
    { items: bloco.filter((item) => !ehAlto(item.model)), lancamentos: false },
  ];
}

/** O prédio pode trocar de versão mais perto que o resto: aí o bloco se parte em dois. */
export function dividirPorDistancia(
  bloco: readonly ItemDoMapa[],
  metros: { cenarioDePertoEmMetros: number; prediosDePertoEmMetros: number },
): { itens: readonly ItemDoMapa[]; metros: number }[] {
  const { cenarioDePertoEmMetros: resto, prediosDePertoEmMetros: predios } = metros;
  if (resto === predios) return [{ itens: bloco, metros: resto }];
  return [
    { itens: bloco.filter((item) => PREDIO.test(item.model)), metros: predios },
    { itens: bloco.filter((item) => !PREDIO.test(item.model)), metros: resto },
  ].filter(({ itens }) => itens.length > 0);
}

export function colocarItem(item: ItemDoMapa, alvo: Matrix4): Matrix4 {
  const [x, y, z] = item.position;
  return alvo.makeRotationY(item.rotationY).setPosition(x, y, z);
}

function chaveDoBloco(item: ItemDoMapa): string {
  const [x, , z] = item.position;
  return `${Math.floor(x / BLOCO_DO_MAPA_EM_METROS)}|${Math.floor(z / BLOCO_DO_MAPA_EM_METROS)}`;
}

/** As peças do mapa, por bloco de 14 × 14 m. Os modelos com parte móvel ficam de fora. */
export function agruparPorBloco(
  itens: readonly ItemDoMapa[],
  pular: ReadonlySet<ItemDoMapa> = new Set(),
): Map<string, ItemDoMapa[]> {
  const blocos = new Map<string, ItemDoMapa[]>();
  for (const item of itens) {
    if (ehSemGrupo(item.model) || pular.has(item)) continue;
    const chave = chaveDoBloco(item);
    const bloco = blocos.get(chave);
    if (bloco) bloco.push(item);
    else blocos.set(chave, [item]);
  }
  return blocos;
}
