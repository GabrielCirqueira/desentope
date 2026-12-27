// A mancha como pintura: um quadrado fino no piso; o desenho e a borda saem do sombreador.
import { BufferAttribute, Mesh, type Object3D, PlaneGeometry } from 'three';
import { MANCHA } from '#configuracao/lodo/manchas';

/** O modelo dá só a cor da paleta e a sombra gravada: toda ponta do quadrado leva os da primeira. */
export function criarPinturaDoPiso(origem: Object3D): Mesh {
  let modelo: Mesh | undefined;
  origem.traverse((filho) => {
    if (!modelo && filho instanceof Mesh) modelo = filho;
  });
  if (!modelo) throw new Error('A mancha não tem malha');
  const lado = MANCHA.raioEmMetros * 2;
  const geometria = new PlaneGeometry(lado, lado).rotateX(-Math.PI / 2);
  const pontos = geometria.getAttribute('position').count;
  for (const [nome, atributo] of Object.entries(modelo.geometry.attributes)) {
    if (nome === 'position' || nome === 'normal') continue;
    const dados = new Float32Array(pontos * atributo.itemSize);
    for (let n = 0; n < pontos; n++)
      for (let c = 0; c < atributo.itemSize; c++)
        dados[n * atributo.itemSize + c] = atributo.getComponent(0, c);
    geometria.setAttribute(nome, new BufferAttribute(dados, atributo.itemSize));
  }
  return new Mesh(geometria, modelo.material);
}
