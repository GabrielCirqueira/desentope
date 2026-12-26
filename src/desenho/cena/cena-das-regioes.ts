// Põe as regiões na cena e as troca.

import { type Object3D, Scene } from 'three';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { Comparacao } from '#desenho/final/antes-e-depois';
import { criarAnfitriaoDaRegiao } from '#desenho/regioes/regiao-atual';

export interface ComparacaoDaRegiao {
  regiao: IdDaRegiao;
  images: Comparacao;
}

/** Tudo que a praça pôs na cena some quando a pessoa está em outra região; a água serve à feira também. */
export function hospedarRegioes(
  cena: Scene,
  modelos: AcervoDeModelos,
  fora: ReadonlySet<Object3D>,
  _agua: Object3D,
) {
  const praca = cena.children.filter((objeto) => !fora.has(objeto));
  return criarAnfitriaoDaRegiao(cena, modelos, praca);
}

/** O que acompanha quem limpa não é da praça: continua visível na feira e no parque. */
export function acrescentarTodoLugar(cena: Scene, fora: Set<Object3D>): Scene {
  const todoLugar = new Scene();
  cena.add(todoLugar);
  fora.add(todoLugar);
  return todoLugar;
}
