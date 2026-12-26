// Desenha as peças do mapa de uma região.
import { type BufferGeometry, type Material, Matrix4, Mesh, type Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import {
  BLOCO_DO_MAPA_EM_METROS,
  type ItemDoMapa,
  type Mapa,
  SEM_GRUPO_MODELOS,
} from '#configuracao/regioes/mapa';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { definirOclusao } from '#desenho/ambiente/luz-gravada';
import { loteRepetido } from '#desenho/cena/instancias/pecas-em-lote';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { congelamento, lancarSombras } from '#desenho/cena/objeto-parado';

const colocacao = new Matrix4();
const ehSemGrupo = (modelo: NomeDoModelo): boolean =>
  (SEM_GRUPO_MODELOS as readonly NomeDoModelo[]).includes(modelo);

const ehAlto = (modelo: NomeDoModelo): boolean => /building|tree|palm/.test(modelo);

/**
 * No nível Leve o bloco se parte em quem faz sombra (prédio e árvore) e o resto, e nada dele
 * aparece no reflexo da água, que fica com o céu e os prédios ao longe.
 */
function dividirPorDetalhe(
  bloco: readonly ItemDoMapa[],
  todos: boolean,
): { items: readonly ItemDoMapa[]; lancamentos: boolean }[] {
  if (todos) return [{ items: bloco, lancamentos: true }];
  return [
    { items: bloco.filter((item) => ehAlto(item.model)), lancamentos: true },
    { items: bloco.filter((item) => !ehAlto(item.model)), lancamentos: false },
  ];
}

const ehPlano = (modelo: NomeDoModelo): boolean => modelo.includes('drain');

function colocarItem(item: ItemDoMapa, alvo: Matrix4): Matrix4 {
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

/** Os modelos saem do mesmo programa, mas o que não é comum a todos não pode ir junto. */
function juntarParado(geometrias: BufferGeometry[]): BufferGeometry {
  const [primeiro] = geometrias;
  if (!primeiro) throw new Error('Bloco da praça sem geometria');
  const comum = Object.keys(primeiro.attributes).filter((nome) =>
    geometrias.every((geometria) => nome in geometria.attributes),
  );
  for (const geometria of geometrias) {
    for (const nome of Object.keys(geometria.attributes)) {
      if (!comum.includes(nome)) geometria.deleteAttribute(nome);
    }
  }
  const indexado = geometrias.every((geometria) => geometria.index);
  const partes = indexado
    ? geometrias
    : geometrias.map((geometria) => (geometria.index ? geometria.toNonIndexed() : geometria));
  const juntado = mergeGeometries(partes, false);
  if (!juntado) throw new Error('Não foi possível juntar a geometria de um bloco da praça');
  return juntado;
}

/**
 * Leva a posição da malha para o meio dela. O Three.js ordena pela posição: com todas em zero
 * não há como desenhar do mais perto para o mais longe, e a placa pinta o que vai ser coberto.
 */
function centroNoBloco(malha: Mesh): void {
  malha.geometry.computeBoundingBox();
  malha.geometry.boundingBox?.getCenter(malha.position);
  malha.geometry.translate(-malha.position.x, -malha.position.y, -malha.position.z);
}

/** Cada malha de cada peça do bloco, já no lugar, separada por material. */
function recolherPorMaterial(
  modelos: AcervoDeModelos,
  itens: readonly ItemDoMapa[],
  posicoes: ReadonlyMap<ItemDoMapa, number>,
  regiao: IdDaRegiao,
): Map<Material, BufferGeometry[]> {
  const porMaterial = new Map<Material, BufferGeometry[]>();
  for (const item of itens) {
    const modelo = modelos.pegarModeloDaLuz(item.model);
    modelo.updateMatrixWorld(true);
    const luz = modelos.pegarLuzDoItem(posicoes.get(item) ?? -1, regiao);
    let malha = 0;
    modelo.traverse((filho) => {
      if (!(filho instanceof Mesh) || Array.isArray(filho.material)) return;
      const geometria = filho.geometry.clone();
      // A conta de malhas é a mesma de quem gravou: todas, na ordem em que são percorridas.
      definirOclusao(geometria, luz[malha++]);
      geometria.applyMatrix4(colocarItem(item, colocacao).multiply(filho.matrixWorld));
      const lista = porMaterial.get(filho.material);
      if (lista) lista.push(geometria);
      else porMaterial.set(filho.material, [geometria]);
    });
  }
  return porMaterial;
}

/** Um bloco do mapa: uma malha por material, separada em quem faz sombra e quem não faz. */
function acrescentarBloco(
  cena: Object3D,
  modelos: AcervoDeModelos,
  bloco: readonly ItemDoMapa[],
  posicoes: ReadonlyMap<ItemDoMapa, number>,
  regiao: IdDaRegiao,
): void {
  for (const { items: itens, lancamentos } of dividirPorDetalhe(bloco, modelos.sombrasDoDetalhe)) {
    for (const [material, geometrias] of recolherPorMaterial(modelos, itens, posicoes, regiao)) {
      const malha = new Mesh(juntarParado(geometrias), material);
      centroNoBloco(malha);
      if (lancamentos) lancarSombras(malha);
      malha.receiveShadow = true;
      if (!modelos.sombrasDoDetalhe) malha.layers.set(DESENHO.semReflexoArea);
      congelamento(malha);
      cena.add(malha);
    }
  }
}

/** Um cenário parado montado peça a peça vira uma malha por material. */
export function acrescentarJuntado(cena: Object3D, grupo: Object3D): void {
  grupo.updateMatrixWorld(true);
  const porMaterial = new Map<Material, BufferGeometry[]>();
  grupo.traverse((filho) => {
    if (!(filho instanceof Mesh) || Array.isArray(filho.material)) return;
    const geometria = filho.geometry.clone().applyMatrix4(filho.matrixWorld);
    const lista = porMaterial.get(filho.material);
    if (lista) lista.push(geometria);
    else porMaterial.set(filho.material, [geometria]);
  });
  for (const [material, geometrias] of porMaterial) {
    const malha = new Mesh(juntarParado(geometrias), material);
    centroNoBloco(malha);
    lancarSombras(malha);
    congelamento(malha);
    cena.add(malha);
  }
}

/**
 * A praça inteira, montada pelo mapa. Nenhum modelo tem a praça toda.
 * O cenário usa os modelos leves em todos os níveis (quem chama carrega a versão leve deles).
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
