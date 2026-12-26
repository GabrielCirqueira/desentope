// Separa o modelo do gancho em cabo e garra.
import { BufferGeometry, Group, Mesh, type Object3D } from 'three';
import { DESENHO_DO_GANCHO } from '#configuracao/ferramentas/gancho/gancho-na-tela';

/** Fica só com os triângulos de um lado da altura de corte; os pontos são os mesmos do original. */
function cortar(origem: BufferGeometry, manterAbaixo: boolean): BufferGeometry {
  const posicoes = origem.getAttribute('position');
  const indice = origem.getIndex();
  const total = indice ? indice.count : posicoes.count;
  const lugar = (i: number): number => (indice ? indice.getX(i) : i);
  const mantido: number[] = [];
  for (let i = 0; i < total; i += 3) {
    const [a, b, c] = [lugar(i), lugar(i + 1), lugar(i + 2)];
    const meio = (posicoes.getY(a) + posicoes.getY(b) + posicoes.getY(c)) / 3;
    if (meio < DESENHO_DO_GANCHO.topoDaGarraEmMetros === manterAbaixo) mantido.push(a, b, c);
  }
  const geometria = new BufferGeometry();
  for (const [nome, atributo] of Object.entries(origem.attributes))
    geometria.setAttribute(nome, atributo);
  geometria.setIndex(mantido);
  return geometria;
}

/** O gancho em duas partes: `claw`, que se lança, e `rod`, que fica na mão. */
export function dividirGancho(modelo: Object3D): Group {
  const grupo = new Group();
  for (const [nome, abaixo] of [
    ['claw', true],
    ['rod', false],
  ] as const) {
    const parte = new Group();
    parte.name = nome;
    modelo.traverse((filho) => {
      if (filho instanceof Mesh)
        parte.add(new Mesh(cortar(filho.geometry, abaixo), filho.material));
    });
    grupo.add(parte);
  }
  return grupo;
}
