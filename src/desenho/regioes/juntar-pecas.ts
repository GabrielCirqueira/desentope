// Junta as peças paradas do mapa em blocos, para o computador desenhar menos vezes.
import {
  type BufferGeometry,
  Group,
  LOD,
  type Material,
  Matrix4,
  Mesh,
  type Object3D,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { ItemDoMapa } from '#configuracao/regioes/mapa';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { definirOclusao } from '#desenho/ambiente/luz-gravada';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { congelamento, lancarSombras } from '#desenho/cena/objeto-parado';
import {
  colocarItem,
  dividirPorDetalhe,
  dividirPorDistancia,
} from '#desenho/regioes/blocos-do-mapa';

const colocacao = new Matrix4();

type PegarModelo = AcervoDeModelos['pegarModelo'];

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
  pegar: PegarModelo,
): Map<Material, BufferGeometry[]> {
  const porMaterial = new Map<Material, BufferGeometry[]>();
  for (const item of itens) {
    const modelo = pegar(item.model);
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
function juntarBloco(
  modelos: AcervoDeModelos,
  bloco: readonly ItemDoMapa[],
  posicoes: ReadonlyMap<ItemDoMapa, number>,
  regiao: IdDaRegiao,
  pegar: PegarModelo,
): Mesh[] {
  const malhas: Mesh[] = [];
  for (const { items: itens, lancamentos } of dividirPorDetalhe(bloco, modelos.sombrasDoDetalhe)) {
    const porMaterial = recolherPorMaterial(modelos, itens, posicoes, regiao, pegar);
    for (const [material, geometrias] of porMaterial) {
      const malha = new Mesh(juntarParado(geometrias), material);
      centroNoBloco(malha);
      if (lancamentos) lancarSombras(malha);
      malha.receiveShadow = true;
      if (!modelos.sombrasDoDetalhe) malha.layers.set(DESENHO.semReflexoArea);
      malhas.push(malha);
    }
  }
  return malhas;
}

/** O bloco com as duas versões. O Three.js mostra a de perto ou a de longe a cada quadro. */
function criarPertoELonge(perto: Mesh[], longe: Mesh[], distanciaEmMetros: number): LOD {
  const troca = new LOD();
  const centro = new Vector3();
  for (const malha of longe) centro.add(malha.position);
  troca.position.copy(centro.divideScalar(Math.max(1, longe.length)));
  const folga = DESENHO.folgaDeTrocaEmMetros / distanciaEmMetros;
  for (const [malhas, metros] of [
    [perto, 0],
    [longe, distanciaEmMetros],
  ] as const) {
    const grupo = new Group();
    for (const malha of malhas) {
      malha.position.sub(troca.position);
      grupo.add(malha);
    }
    troca.addLevel(grupo, metros, folga);
  }
  return troca;
}

/** Põe na cena um bloco do mapa; do Normal para cima, com a versão de perto para quando se chega perto. */
export function acrescentarBloco(
  cena: Object3D,
  modelos: AcervoDeModelos,
  bloco: readonly ItemDoMapa[],
  posicoes: ReadonlyMap<ItemDoMapa, number>,
  regiao: IdDaRegiao,
): void {
  const juntar = (itens: readonly ItemDoMapa[], pegar: PegarModelo) =>
    juntarBloco(modelos, itens, posicoes, regiao, pegar);
  for (const { itens, metros } of dividirPorDistancia(bloco, modelos)) {
    const longe = juntar(itens, modelos.pegarModeloDeLonge);
    const objetos =
      metros > 0
        ? [criarPertoELonge(juntar(itens, modelos.pegarModeloDaLuz), longe, metros)]
        : longe;
    for (const objeto of objetos) {
      congelamento(objeto);
      cena.add(objeto);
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
