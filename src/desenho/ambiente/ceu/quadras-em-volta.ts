// As ruas e quadras em volta da região: fecham o vazio que aparecia do alto.
import {
  BoxGeometry,
  CircleGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { criarSorteio, materialDaJanela } from '#desenho/ambiente/ceu/cidade-ao-longe';
import { NEBLINA_ENTAO_TOM } from '#desenho/ambiente/materiais/tom-de-cor';

const { quadras: Q } = OLHAR;

const glsl = (cor: number): string => {
  const { r, g, b } = new Color(cor);
  return `vec3(${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)})`;
};

/** A malha de ruas nasce no material: calçada no meio da quadra, rua e faixa entre elas. */
function materialDasRuas(): MeshLambertMaterial {
  const material = new MeshLambertMaterial({ color: 0xffffff });
  const meiaRua = (Q.ruaEmMetros / 2 / Q.passoEmMetros).toFixed(4);
  material.onBeforeCompile = (sombreador) => {
    sombreador.vertexShader = sombreador.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vRua;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRua = position.xz;');
    sombreador.fragmentShader = sombreador.fragmentShader
      .replace('#include <tonemapping_fragment>', NEBLINA_ENTAO_TOM)
      .replace('#include <colorspace_fragment>', '')
      .replace('#include <fog_fragment>', '')
      .replace('#include <common>', '#include <common>\nvarying vec2 vRua;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 q = vRua / ${Q.passoEmMetros.toFixed(1)};
        vec2 d = abs(fract(q) - .5);
        vec2 longe = .5 - d;
        float rua = 1. - step(${meiaRua}, min(longe.x, longe.y));
        float traco = step(min(longe.x, longe.y), .008) * step(.5, fract((longe.x < longe.y ? q.y : q.x) * 8.));
        float esquina = 1. - step(${meiaRua}, max(longe.x, longe.y));
        diffuseColor.rgb = mix(${glsl(Q.corDaCalcada)}, ${glsl(Q.corDaRua)}, rua);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(Q.corDaFaixa)}, traco * (1. - esquina) * .7);`,
      );
  };
  return material;
}

/** O meio de cada quadra que cai entre a região e o horizonte. */
function listarQuadras(): [number, number][] {
  const { deEmMetros: de, ateEmMetros: ate } = Q.predios;
  const saida: [number, number][] = [];
  const quantas = Math.ceil(ate / Q.passoEmMetros);
  for (let i = -quantas; i < quantas; i++)
    for (let j = -quantas; j < quantas; j++) {
      const x = (i + 0.5) * Q.passoEmMetros;
      const z = (j + 0.5) * Q.passoEmMetros;
      const maior = Math.max(Math.abs(x), Math.abs(z));
      if (maior >= de && maior <= ate) saida.push([x, z]);
    }
  return saida;
}

/** Quatro prédios baixos por quadra, atrás dos da região para quem olha do chão. */
function criarPredios(): InstancedMesh {
  const quadras = listarQuadras();
  const lado = (Q.passoEmMetros - Q.ruaEmMetros) / 2;
  const geometria = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const malha = new InstancedMesh(geometria, materialDaJanela(), quadras.length * 4);
  const sorteio = criarSorteio(Q.semente);
  const matriz = new Matrix4();
  const posicao = new Vector3();
  const tamanho = new Vector3();
  const reto = new Quaternion();
  const cor = new Color();
  for (const [indice, [x, z]] of quadras.entries())
    for (let k = 0; k < 4; k++) {
      const altura = Q.predios.alturaMinimaEmMetros + sorteio() * Q.predios.alcanceEmMetros;
      posicao.set(x + ((k % 2) - 0.5) * lado, Q.elevacaoEmMetros, z + ((k >> 1) - 0.5) * lado);
      tamanho.set(lado - 0.8, altura, lado - 0.8);
      malha.setMatrixAt(indice * 4 + k, matriz.compose(posicao, reto, tamanho));
      malha.setColorAt(
        indice * 4 + k,
        cor.setHSL(0.04 + sorteio() * 0.08, 0.32, 0.6 + sorteio() * 0.16),
      );
    }
  malha.frustumCulled = false;
  return malha;
}

export function acrescentarQuadras(cena: Scene): void {
  const chao = new Mesh(
    new CircleGeometry(Q.raioEmMetros, 48).rotateX(-Math.PI / 2),
    materialDasRuas(),
  );
  chao.position.y = Q.elevacaoEmMetros;
  cena.add(chao, criarPredios());
}
