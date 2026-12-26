// O anel no cabo: uma cinta da cor do último marco que a ferramenta passou (5, 10, 15 e 20).
import {
  BufferAttribute,
  type BufferGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  type Object3D,
  Vector3,
} from 'three';
import { ANEIS_DO_NIVEL as RINGS } from '#configuracao/ferramentas/comum/marcos-de-nivel';

const cantos = [new Vector3(), new Vector3(), new Vector3()] as const;

/** O meio e o raio do cabo na altura pedida: onde as arestas do modelo cruzam esse plano. */
function fatiaEm(modelo: Object3D, altura: number): { x: number; z: number; raio: number } {
  let [xMinimo, xMaximo, zMinimo, zMaximo] = [Infinity, -Infinity, Infinity, -Infinity];
  const cruzar = (a: Vector3, b: Vector3): void => {
    if (a.y > altura === b.y > altura) return;
    const t = (altura - a.y) / (b.y - a.y);
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    [xMinimo, xMaximo] = [Math.min(xMinimo, x), Math.max(xMaximo, x)];
    [zMinimo, zMaximo] = [Math.min(zMinimo, z), Math.max(zMaximo, z)];
  };
  modelo.traverse((filho) => {
    if (!(filho instanceof Mesh)) return;
    const posicao = filho.geometry.getAttribute('position');
    const indice = filho.geometry.getIndex();
    const total = indice ? indice.count : posicao.count;
    for (let i = 0; i < total; i += 3) {
      for (const [k, canto] of cantos.entries())
        canto.fromBufferAttribute(posicao, indice ? indice.getX(i + k) : i + k);
      cruzar(cantos[0], cantos[1]);
      cruzar(cantos[1], cantos[2]);
      cruzar(cantos[2], cantos[0]);
    }
  });
  if (xMinimo > xMaximo) return { x: 0, z: 0, raio: RINGS.raioMinimoEmMetros };
  const raio = Math.max(xMaximo - xMinimo, zMaximo - zMinimo) / 2;
  return { x: (xMinimo + xMaximo) / 2, z: (zMinimo + zMaximo) / 2, raio };
}

/** Pinta a peça inteira com uma cor da paleta. */
function pintar(geometria: BufferGeometry, celula: number): void {
  const colunas = RINGS.colunasDaPaleta;
  const u = ((celula % colunas) + 0.5) / colunas;
  const v = 1 - (Math.floor(celula / colunas) + 0.5) / colunas;
  const uv = new Float32Array(geometria.getAttribute('position').count * 2);
  for (let i = 0; i < uv.length; i += 2) uv.set([u, v], i);
  geometria.setAttribute('uv', new BufferAttribute(uv, 2));
}

/** Um anel por marco no cabo de `model`, a esta altura. Devolve quem mostra o do nível de agora. */
export function acrescentarAneisDoNivel(
  modelo: Object3D,
  alturaEmMetros: number,
): (nivel: number) => void {
  const { x, z, raio } = fatiaEm(modelo, alturaEmMetros);
  const largo = Math.max(RINGS.raioMinimoEmMetros, raio * RINGS.fatorDoRaio);
  return acrescentarFaixas(
    modelo,
    new Vector3(x, alturaEmMetros, z),
    largo,
    RINGS.faixaEmMetros,
    0,
  );
}

/** O anel da máquina do Escovão fica no meio do guidão, que é deitado. */
export function acrescentarAneisDaBarra(modelo: Object3D): (nivel: number) => void {
  const { center: centro, raioEmMetros, comprimentoEmMetros } = RINGS.barraDaMaquina;
  return acrescentarFaixas(
    modelo,
    new Vector3(...centro),
    raioEmMetros,
    comprimentoEmMetros,
    Math.PI / 2,
  );
}

function acrescentarFaixas(
  modelo: Object3D,
  centro: Vector3,
  raio: number,
  comprimentoEmMetros: number,
  inclinacaoEmRadianos: number,
): (nivel: number) => void {
  let origem: Mesh | null = null;
  modelo.traverse((filho) => {
    if (!origem && filho instanceof Mesh) origem = filho;
  });
  const corpo = origem as Mesh | null;
  if (!corpo) return () => {};
  const grupo = new Group();
  grupo.name = 'level-rings';
  grupo.position.copy(centro);
  grupo.rotation.z = inclinacaoEmRadianos;
  const aneis = RINGS.marcas.map(({ nivel, celula }) => {
    const geometria = new CylinderGeometry(raio, raio, comprimentoEmMetros, RINGS.lados);
    pintar(geometria, celula);
    const malha = new Mesh(geometria, corpo.material);
    malha.visible = false;
    grupo.add(malha);
    return { nivel, malha };
  });
  modelo.add(grupo);
  return (nivel) => {
    for (const [i, anel] of aneis.entries()) {
      const proximo = aneis[i + 1];
      anel.malha.visible = nivel >= anel.nivel && (!proximo || nivel < proximo.nivel);
    }
  };
}
