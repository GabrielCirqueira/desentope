// O modelo e o jeito de se mover de cada ferramenta na mão.

import type { Object3D } from 'three';
import type { IdDoDesenhoDaFerramenta } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { Curva } from '#desenho/ferramentas/comum/comportamento';
import { curvaDoGancho } from '#desenho/ferramentas/curvas/gancho';
import { curvaDoGolpe } from '#desenho/ferramentas/curvas/golpe';
import { curvaDaMangueira } from '#desenho/ferramentas/curvas/mangueira';
import { curvaDaMao } from '#desenho/ferramentas/curvas/mao';
import { curvaDaPa } from '#desenho/ferramentas/curvas/pa';
import { curvaDaAlavanca } from '#desenho/ferramentas/curvas/pe-de-cabra';
import { curvaDoPegador } from '#desenho/ferramentas/curvas/pegador';
import { curvaDoRastelo } from '#desenho/ferramentas/curvas/rastelo';
import { curvaDoSoprador } from '#desenho/ferramentas/curvas/soprador';
import { curvaDaSuccao } from '#desenho/ferramentas/curvas/succao';
import { curvaDaVassoura } from '#desenho/ferramentas/curvas/vassoura';
import { dividirGancho } from '#desenho/ferramentas/gancho/partes-do-gancho';
import { carregarPa } from '#desenho/ferramentas/pa/pa';

export const CURVAS: Record<IdDoDesenhoDaFerramenta, Curva> = {
  broom: curvaDaVassoura,
  grabber: curvaDoPegador,
  rake: curvaDoRastelo,
  blower: curvaDoSoprador,
  hand: curvaDaMao,
  shovel: curvaDaPa,
  hook: curvaDoGancho,
  hose: curvaDaMangueira,
  suction: curvaDaSuccao,
  axe: curvaDoGolpe,
  sledgehammer: curvaDoGolpe,
  crowbar: curvaDaAlavanca,
};

/** O gancho se divide em cabo e garra, e a pá ganha o torrão; as outras são o modelo. */
export function formaDe(
  id: IdDoDesenhoDaFerramenta,
  modelo: Object3D,
  modelos: AcervoDeModelos,
): Object3D {
  if (id === 'hook') return dividirGancho(modelo);
  return id === 'shovel' ? carregarPa(modelo, modelos) : modelo;
}
