// Desenha as peças do mapa de uma região.

import { Mesh, type Object3D } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { ItemDoMapa, Mapa } from '#configuracao/regioes/mapa';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { definirOclusao } from '#desenho/ambiente/luz-gravada';
import { loteRepetido } from '#desenho/cena/instancias/pecas-em-lote';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { congelamento, lancarSombras } from '#desenho/cena/objeto-parado';
import { agruparPorBloco, ehSemGrupo } from '#desenho/regioes/blocos-do-mapa';
import { acrescentarBloco } from '#desenho/regioes/juntar-pecas';

const ehPlano = (modelo: NomeDoModelo): boolean => modelo.includes('drain');

/**
 * A praça inteira, montada pelo mapa. Nenhum modelo tem a praça toda.
 * No Leve o cenário usa só os modelos de longe; nos outros níveis, os de perto aparecem até a
 * distância do nível.
 * A parte parada vira uma malha por bloco e por material: o mapa tem 116 modelos
 * diferentes, e uma instância por modelo passaria das 120 chamadas de desenho.
 * O bloco deixa a câmera descartar o que está atrás dela.
 */
export function acrescentarMapa(
  cena: Object3D,
  modelos: AcervoDeModelos,
  mapa: Mapa,
  pular: ReadonlySet<ItemDoMapa> = new Set(),
  regiao: IdDaRegiao = 'plaza',
): void {
  const posicoes = new Map(mapa.items.map((item, indice) => [item, indice]));
  for (const bloco of agruparPorBloco(mapa.items, pular).values()) {
    acrescentarBloco(cena, modelos, bloco, posicoes, regiao);
  }
  // Os que têm parte móvel, ou que outras partes do jogo procuram, ficam como objetos.
  const plano: Object3D[] = [];
  for (const [indice, item] of mapa.items.entries()) {
    if (!ehSemGrupo(item.model) || pular.has(item)) continue;
    const objeto = modelos.pegarModeloDaLuz(item.model).clone();
    objeto.name = item.model;
    const luz = modelos.pegarLuzDoItem(indice, regiao);
    let malha = 0;
    objeto.traverse((filho) => {
      if (!(filho instanceof Mesh)) return;
      // Ralo é chapa no chão: sem luz gravada própria, para os iguais dividirem a geometria.
      if (ehPlano(item.model)) return;
      filho.geometry = filho.geometry.clone();
      definirOclusao(filho.geometry, luz[malha++]);
    });
    objeto.position.set(...item.position);
    objeto.rotation.y = item.rotationY;
    // Ralo é chapa no chão: a sombra dele não aparece e custa uma chamada.
    if (!ehPlano(item.model)) lancarSombras(objeto);
    congelamento(objeto);
    cena.add(objeto);
    if (ehPlano(item.model)) plano.push(objeto);
  }
  // Parados: copia o lugar uma vez.
  for (const lote of loteRepetido(cena, plano)) lote.atualizar();
}
