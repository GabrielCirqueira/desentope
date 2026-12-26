// Corta a forma de uma peça em pedaços.
import { type Box3, type BufferGeometry, Matrix4, type Mesh, Vector3 } from 'three';
import type { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';

const ponto = new Vector3();

export type Ficha = (typeof DESENHO_DO_GOLPE.pecas)[keyof typeof DESENHO_DO_GOLPE.pecas];

/** Traz o modelo para a posição de uso: em pé se for preciso, no tamanho e centrado na base. */
export function gravar(origem: Mesh, ficha: Ficha, caixa: Box3): BufferGeometry {
  const geometria = origem.geometry.index
    ? origem.geometry.toNonIndexed()
    : origem.geometry.clone();
  origem.updateMatrixWorld();
  geometria.applyMatrix4(origem.matrixWorld).applyMatrix4(baseDe(ficha));
  const meio = caixa.getCenter(new Vector3());
  geometria.translate(-meio.x, -caixa.min.y, -meio.z);
  geometria.computeVertexNormals();
  return geometria;
}

/** De pé, o comprimento do modelo vira a altura: a tora abre de lado a lado, o bloco mostra a face lisa. */
export function baseDe(ficha: Ficha): Matrix4 {
  const base = new Matrix4();
  const paraCima = new Vector3(0, 1, 0);
  const frente = new Vector3(0, 0, 1);
  if (ficha.postura === 'log') base.makeBasis(paraCima, frente, new Vector3(1, 0, 0));
  else base.makeBasis(paraCima, new Vector3(-1, 0, 0), frente);
  return base.premultiply(new Matrix4().makeScale(ficha.escala, ficha.escala, ficha.escala));
}

/** O canto que dá a cor do miolo: um ponto da ponta de cima, onde a madeira já está cortada. */
function cantoInterno(geometria: BufferGeometry): number {
  const posicoes = geometria.getAttribute('position');
  const normals = geometria.getAttribute('normal');
  let melhor = 0;
  let placar = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < posicoes.count; i++) {
    const valor = normals.getY(i) * 10 + posicoes.getY(i);
    if (valor > placar) {
      placar = valor;
      melhor = i;
    }
  }
  return melhor;
}

/** Aperta a peça dentro de uma célula: o que passa da borda vira a face do corte. */
export function celula(fonte: BufferGeometry, limites: Box3, origem: Vector3): BufferGeometry {
  const geometria = fonte.clone();
  const posicoes = geometria.getAttribute('position');
  const interno = cantoInterno(fonte);
  for (let i = 0; i < posicoes.count; i += 3) {
    let fora = 0;
    for (let k = i; k < i + 3; k++) {
      ponto.fromBufferAttribute(posicoes, k);
      if (!limites.containsPoint(ponto)) fora++;
      limites.clampPoint(ponto, ponto);
      posicoes.setXYZ(k, ponto.x - origem.x, ponto.y - origem.y, ponto.z - origem.z);
    }
    if (fora === 3) pintarAs(geometria, i, interno);
  }
  geometria.computeVertexNormals();
  return geometria;
}

function pintarAs(geometria: BufferGeometry, triangulo: number, from: number): void {
  for (const nome of ['uv', 'color', '_detalhe']) {
    const atributo = geometria.getAttribute(nome);
    if (!atributo) continue;
    for (let k = triangulo; k < triangulo + 3; k++) {
      for (let c = 0; c < atributo.itemSize; c++) {
        atributo.setComponent(k, c, atributo.getComponent(from, c));
      }
    }
  }
}
