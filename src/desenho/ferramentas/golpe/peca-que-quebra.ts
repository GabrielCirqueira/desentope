// Uma peça que se vê quebrar (F05): inteira, com riscos, e depois em pedaços que caem.
import {
  Box3,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  Vector3,
} from 'three';
import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';

type Ficha = (typeof DESENHO_DO_GOLPE.pecas)[keyof typeof DESENHO_DO_GOLPE.pecas];

interface Pedaco {
  objeto: Object3D;
  origem: Vector3;
}

export interface Quebravel {
  /** A peça inteira, em pé, com a base em zero e a frente para +Z. */
  inteiro: Group;
  /** Mostra esta parte dos riscos, de 0 a 1. */
  definirRachaduras(parte: number): void;
  /** Os pedaços, com a mesma base. */
  destrocos: Group;
  /** Põe os pedaços onde estão `seconds` depois de quebrar. */
  cair(segundos: number): void;
}

const ponto = new Vector3();

/** Traz o modelo para a posição de uso: em pé se for preciso, no tamanho e centrado na base. */
function gravar(origem: Mesh, ficha: Ficha, caixa: Box3): BufferGeometry {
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
function baseDe(ficha: Ficha): Matrix4 {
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
function celula(fonte: BufferGeometry, limites: Box3, origem: Vector3): BufferGeometry {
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
  for (const nome of ['uv', 'color']) {
    const atributo = geometria.getAttribute(nome);
    if (!atributo) continue;
    for (let k = triangulo; k < triangulo + 3; k++) {
      for (let c = 0; c < atributo.itemSize; c++) {
        atributo.setComponent(k, c, atributo.getComponent(from, c));
      }
    }
  }
}

/** Riscos em ziguezague que saem do ponto da batida para as bordas, na face da frente. */
function criarRachaduras(caixa: Box3): Mesh<BufferGeometry, MeshBasicMaterial> {
  const {
    rachaduras,
    larguraDaRachaduraEmMetros,
    passosDaRachadura,
    ziguezagueDaRachaduraEmRadianos,
  } = DESENHO_DO_GOLPE;
  const largura = caixa.max.x - caixa.min.x;
  const altura = caixa.max.y - caixa.min.y;
  const vertices: number[] = [];
  /** Um trecho que afina de `wide` até `thin`. */
  const linha = (from: number[], ate: number[], largo: number, fino: number): void => {
    const [x0 = 0, y0 = 0] = from;
    const [x1 = 0, y1 = 0] = ate;
    const comprimento = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / comprimento;
    const ny = (x1 - x0) / comprimento;
    const canto = (x: number, y: number, meio: number) => [x + nx * meio, y + ny * meio, 0];
    const [a, b] = [canto(x0, y0, largo), canto(x0, y0, -largo)];
    const [c, d] = [canto(x1, y1, fino), canto(x1, y1, -fino)];
    vertices.push(...a, ...b, ...c, ...c, ...b, ...d);
  };
  for (let i = 0; i < rachaduras; i++) {
    // O ângulo áureo espalha os riscos sem deixar desenho simétrico.
    const angulo = i * GESTOS.rake.anguloDouradoEmRadianos + 1;
    let from = [0, altura * DESENHO_DO_GOLPE.parteDoCentroDaRachadura];
    for (let k = 1; k <= passosDaRachadura; k++) {
      const curva =
        angulo + (k % 2 === 0 ? ziguezagueDaRachaduraEmRadianos : -ziguezagueDaRachaduraEmRadianos);
      const passo = altura / 2 / passosDaRachadura;
      const x = (from[0] ?? 0) + Math.cos(curva) * passo;
      const y = (from[1] ?? 0) + Math.sin(curva) * passo;
      const ate = [
        Math.max(-largura / 2, Math.min(largura / 2, x)),
        Math.max(0, Math.min(altura, y)),
      ];
      linha(
        from,
        ate,
        larguraDaRachaduraEmMetros * (1 - (k - 1) / passosDaRachadura),
        larguraDaRachaduraEmMetros * (1 - k / passosDaRachadura),
      );
      from = ate;
    }
  }
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometria.setDrawRange(0, 0);
  const malha = new Mesh(
    geometria,
    new MeshBasicMaterial({ color: DESENHO_DO_GOLPE.corDaRachadura, side: DoubleSide }),
  );
  malha.position.z = caixa.max.z + DESENHO_DO_GOLPE.elevacaoDaRachaduraEmMetros;
  return malha;
}

export function criarQuebravel(modelo: Object3D, ficha: Ficha): Quebravel {
  const caixa = new Box3().setFromObject(modelo).applyMatrix4(baseDe(ficha));
  const partes: { geometria: BufferGeometry; origem: Mesh }[] = [];
  modelo.traverse((filho) => {
    if (filho instanceof Mesh)
      partes.push({ geometria: gravar(filho, ficha, caixa), origem: filho });
  });
  const tamanho = caixa.getSize(new Vector3());
  const local = new Box3(
    new Vector3(-tamanho.x / 2, 0, -tamanho.z / 2),
    new Vector3(tamanho.x / 2, tamanho.y, tamanho.z / 2),
  );
  const inteiro = new Group();
  for (const { geometria, origem } of partes) inteiro.add(new Mesh(geometria, origem.material));
  const rachaduras = criarRachaduras(local);
  if (ficha.postura === 'slab') inteiro.add(rachaduras);

  const destrocos = new Group();
  const pedacos: Pedaco[] = [];
  const [cx, cy, cz] = ficha.casas;
  for (let i = 0; i < cx * cy * cz; i++) {
    const lugar = [i % cx, Math.floor(i / cx) % cy, Math.floor(i / (cx * cy))] as const;
    const passo = new Vector3(tamanho.x / cx, tamanho.y / cy, tamanho.z / cz);
    const minimo = new Vector3(...lugar).multiply(passo).add(local.min);
    const limites = new Box3(minimo, minimo.clone().add(passo));
    const origem = limites.getCenter(new Vector3());
    const objeto = new Group();
    for (const { geometria, origem: peca } of partes) {
      objeto.add(new Mesh(celula(geometria, limites, origem), peca.material));
    }
    destrocos.add(objeto);
    pedacos.push({ objeto, origem });
  }

  return {
    inteiro,
    destrocos,
    definirRachaduras(parte) {
      const mostrado = Math.ceil(parte * DESENHO_DO_GOLPE.rachaduras);
      rachaduras.geometry.setDrawRange(0, mostrado * DESENHO_DO_GOLPE.passosDaRachadura * 6);
    },
    cair(segundos) {
      const v = DESENHO_DO_GOLPE;
      const t = segundos / v.quebraEmSegundos;
      const encolhimento = 1 - Math.max(0, t - v.encolhimentoDe) / (1 - v.encolhimentoDe);
      for (const [i, { objeto, origem }] of pedacos.entries()) {
        const lado = origem.x === 0 ? 0.3 * (i % 2 === 0 ? 1 : -1) : Math.sign(origem.x);
        const elevacao = v.elevacaoEmMetrosPorSegundo * (origem.y > tamanho.y / 2 ? 1 : 0.6);
        const y =
          origem.y +
          elevacao * segundos -
          (v.gravidadeEmMetrosPorSegundo * segundos * segundos) / 2;
        const descanso = Math.min(tamanho.x, tamanho.y) / 4;
        const virada = Math.min(Math.PI / 2, v.cambalhotaEmRadianosPorSegundo * segundos);
        const paraFora = Math.min(segundos, 0.6) * v.espalhamentoEmMetrosPorSegundo;
        objeto.position.set(
          origem.x + lado * paraFora,
          Math.max(descanso, y),
          origem.z + (i % 3) * 0.2 * paraFora,
        );
        objeto.rotation.set(0, 0, -lado * virada);
        objeto.scale.setScalar(Math.max(0, encolhimento));
      }
    },
  };
}
