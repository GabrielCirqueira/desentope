// Diz ao sombreador o que é folha, parede ou piso nos modelos detalhados. Nos de hoje isso sai do
// número da cor na paleta; os detalhados trazem a cor em cada ponta e usam um número só.
import {
  type BufferAttribute,
  type BufferGeometry,
  Mesh,
  type Object3D,
  Uint8BufferAttribute,
} from 'three';
import { TIPO } from '#desenho/ambiente/materiais/trechos-do-sombreador';

const COM_FOLHAS = /tree|bush|palm|hedge|planter/;
const PISO_CLARO =
  /^kit\/(floor-(plain|large|wave|star|border|center|drain)|sidewalk-plain|edge-|curb-)/;
const PAREDE = /^kit\/building-[abc]-/;
/** Loja, prédio de esquina e barraca: parede e toldo com a cor mais gasta. */
const FACHADA = /^(kit\/(building|shop)-|props\/stall-)/;
/** Folha é o que é bem mais verde que vermelho e azul; tronco e vaso ficam de fora. */
const FOLGA_DO_VERDE = 1.15;

const ehVerde = (cor: BufferAttribute, ponta: number): boolean =>
  cor.getY(ponta) > cor.getX(ponta) * FOLGA_DO_VERDE &&
  cor.getY(ponta) > cor.getZ(ponta) * FOLGA_DO_VERDE;

/** O tipo de cada ponta; zero deixa valer o da paleta. */
function tiposDe(geometria: BufferGeometry, caminho: string): Uint8Array {
  const tipos = new Uint8Array(geometria.getAttribute('position').count);
  if (PISO_CLARO.test(caminho)) return tipos.fill(TIPO.ultimoChao);
  if (PAREDE.test(caminho)) return tipos.fill(TIPO.primeiraParede);
  const cor = geometria.getAttribute('color') as BufferAttribute | undefined;
  if (!cor || !COM_FOLHAS.test(caminho)) return tipos;
  return tipos.map((_, ponta) => (ehVerde(cor, ponta) ? TIPO.primeiraFolhagem : 0));
}

/** Só para quem tem cor nas pontas. `caminho` é o do modelo, como `kit/hedge.glb`. */
export function definirTipos(raiz: Object3D, caminho: string): void {
  const fachada = FACHADA.test(caminho) ? 1 : 0;
  raiz.traverse((objeto) => {
    if (!(objeto instanceof Mesh)) return;
    const geometria = objeto.geometry as BufferGeometry;
    if (!geometria.getAttribute('color')) return;
    const pontas = geometria.getAttribute('position').count;
    geometria.setAttribute(
      'facade',
      new Uint8BufferAttribute(new Uint8Array(pontas).fill(fachada), 1),
    );
    geometria.setAttribute('kind', new Uint8BufferAttribute(tiposDe(geometria, caminho), 1));
  });
}
