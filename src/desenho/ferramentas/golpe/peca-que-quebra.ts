// Uma peça que se vê quebrar: inteira, com riscos, e depois em pedaços que caem.
import {
  Box3,
  type BufferGeometry,
  Group,
  Mesh,
  type Object3D,
  type PerspectiveCamera,
  Vector3,
} from 'three';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { baseDe, celula, type Ficha, gravar } from '#desenho/ferramentas/golpe/cortar-em-pedacos';
import { afastarDaCamera, maiorTamanho } from '#desenho/ferramentas/golpe/longe-da-camera';
import { criarRachaduras } from '#desenho/ferramentas/golpe/rachaduras';

interface Parte {
  geometria: BufferGeometry;
  origem: Mesh;
}

interface Pedaco {
  objeto: Object3D;
  origem: Vector3;
  /** A maior medida dele, em metros. */
  tamanhoEmMetros: number;
}

const posicao = new Vector3();

export interface Quebravel {
  /** A peça inteira, em pé, com a base em zero e a frente para +Z. */
  inteiro: Group;
  /** Mostra esta parte dos riscos, de 0 a 1. */
  definirRachaduras(parte: number): void;
  /** Os pedaços, com a mesma base. */
  destrocos: Group;
  /** Põe os pedaços onde estão `seconds` depois de quebrar. */
  cair(segundos: number, camera: PerspectiveCamera): void;
}

/** Corta a peça numa grade: cada casa vira um pedaço solto. */
function criarPedacos(ficha: Ficha, partes: readonly Parte[], local: Box3, tamanho: Vector3) {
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
    pedacos.push({ objeto, origem, tamanhoEmMetros: passo.length() });
  }
  return { destrocos, pedacos };
}

export function criarQuebravel(modelo: Object3D, ficha: Ficha): Quebravel {
  const caixa = new Box3().setFromObject(modelo).applyMatrix4(baseDe(ficha));
  const partes: Parte[] = [];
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

  const { destrocos, pedacos } = criarPedacos(ficha, partes, local, tamanho);

  return {
    inteiro,
    destrocos,
    definirRachaduras(parte) {
      const mostrado = Math.ceil(parte * DESENHO_DO_GOLPE.rachaduras);
      rachaduras.geometry.setDrawRange(0, mostrado * DESENHO_DO_GOLPE.passosDaRachadura * 6);
    },
    cair(segundos, camera) {
      const v = DESENHO_DO_GOLPE;
      const t = segundos / v.quebraEmSegundos;
      const encolhimento = 1 - Math.max(0, t - v.encolhimentoDe) / (1 - v.encolhimentoDe);
      for (const [i, { objeto, origem, tamanhoEmMetros }] of pedacos.entries()) {
        const lado = origem.x === 0 ? 0.3 * (i % 2 === 0 ? 1 : -1) : Math.sign(origem.x);
        const elevacao = v.elevacaoEmMetrosPorSegundo * (origem.y > tamanho.y / 2 ? 1 : 0.6);
        const y =
          origem.y +
          elevacao * segundos -
          (v.gravidadeEmMetrosPorSegundo * segundos * segundos) / 2;
        const descanso = Math.min(tamanho.x, tamanho.y) / 4;
        const virada = Math.min(Math.PI / 2, v.cambalhotaEmRadianosPorSegundo * segundos);
        const saida = Math.min(segundos, 0.6) * v.espalhamentoEmMetrosPorSegundo;
        objeto.position.set(
          origem.x + lado * saida,
          Math.max(descanso, y),
          origem.z - (Math.min(segundos, 0.6) + (i % 3) * 0.1) * v.recuoEmMetrosPorSegundo,
        );
        const longe = afastarDaCamera(
          destrocos.localToWorld(posicao.copy(objeto.position)),
          camera,
        );
        objeto.position.copy(destrocos.worldToLocal(posicao));
        const cabe = Math.min(1, maiorTamanho(longe, camera) / tamanhoEmMetros);
        const pressa = Math.min(1, segundos / v.pertoDaCamera.encolheEmSegundos);
        objeto.rotation.set(0, 0, -lado * virada);
        objeto.scale.setScalar(Math.max(0, encolhimento) * (1 + (cabe - 1) * pressa));
      }
    },
  };
}
