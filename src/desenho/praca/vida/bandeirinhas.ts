// As bandeirinhas da praça.
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Object3D,
  type Scene,
} from 'three';
import { VIDA_DA_PRACA as LIFE } from '#configuracao/praca/praca-viva';
import { basic, type Efeito } from '#desenho/praca/vida/lugar-na-praca';

const provisorio = new Object3D();

const tom = new Color();

export function bandeirinhas(cena: Scene): Efeito {
  const B = LIFE.bandeirinhas;
  const geometria = new BufferGeometry();
  const meio = B.marcaEmMetros / 2;
  geometria.setAttribute(
    'position',
    new Float32BufferAttribute([-meio, 0, 0, meio, 0, 0, 0, -B.marcaEmMetros, 0], 3),
  );
  const total = B.marcas * B.linhas.length;
  const malha = new InstancedMesh(geometria, basic(0xffffff), total);
  malha.frustumCulled = false;
  const textos: number[] = [];
  const alturaEm = (parte: number): number =>
    B.alturaEmMetros - B.caimentoEmMetros * 4 * parte * (1 - parte);
  for (let i = 0; i < total; i++) {
    const linha = B.linhas[Math.floor(i / B.marcas)] ?? B.linhas[0];
    const parte = (i % B.marcas) / (B.marcas - 1);
    const x = linha.x + (parte - 0.5) * linha.vaoEmMetros;
    malha.setColorAt(i, tom.setHex(B.cores[i % B.cores.length] ?? 0xffffff));
    provisorio.position.set(x, alturaEm(parte), linha.z);
    provisorio.rotation.set(0, 0, 0);
    provisorio.updateMatrix();
    malha.setMatrixAt(i, provisorio.matrix);
    // O fio liga cada bandeirinha à seguinte.
    const proximo = (i % B.marcas) + 1;
    if (proximo >= B.marcas) continue;
    const proximaParte = proximo / (B.marcas - 1);
    textos.push(x, alturaEm(parte), linha.z);
    textos.push(
      linha.x + (proximaParte - 0.5) * linha.vaoEmMetros,
      alturaEm(proximaParte),
      linha.z,
    );
  }
  const fio = new BufferGeometry();
  fio.setAttribute('position', new Float32BufferAttribute(textos, 3));
  const fios = new LineSegments(fio, new LineBasicMaterial({ color: B.corDoCordao }));
  const todos = new Group();
  todos.add(malha, fios);
  todos.visible = false;
  cena.add(todos);
  return {
    atualizar(estado) {
      todos.visible = estado.terminado || estado.reabertura.shopOpen.every(Boolean);
    },
  };
}
