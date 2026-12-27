// Os prédios no horizonte.
import {
  BoxGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { NEBLINA_ENTAO_TOM } from '#desenho/ambiente/materiais/tom-de-cor';

const PARA_CIMA = new Vector3(0, 1, 0);
const { horizonte: S } = OLHAR;
const MULTIPLICADOR_DO_LCG = 16_807;
const MODULO_DO_LCG = 2_147_483_647;

/** Sorteio com semente fixa: a cidade ao longe é a mesma em toda partida. */
export function criarSorteio(semente: number): () => number {
  let estado = semente;
  return () => {
    estado = (estado * MULTIPLICADOR_DO_LCG) % MODULO_DO_LCG;
    return estado / MODULO_DO_LCG;
  };
}

/** As janelas nascem no material: a face lateral escurece em retângulos, sem textura. */
export function materialDaJanela(): MeshLambertMaterial {
  const material = new MeshLambertMaterial({ color: S.cor });
  material.onBeforeCompile = (sombreador) => {
    sombreador.vertexShader = sombreador.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBox;varying vec3 vFace;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vBox = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz),
          length(instanceMatrix[2].xyz)) * position;
        vFace = normal;`,
      );
    // É o que mais fica na névoa: ela precisa vir antes do tom, como no resto.
    sombreador.fragmentShader = sombreador.fragmentShader
      .replace('#include <tonemapping_fragment>', NEBLINA_ENTAO_TOM)
      .replace('#include <colorspace_fragment>', '')
      .replace('#include <fog_fragment>', '')
      .replace('#include <common>', '#include <common>\nvarying vec3 vBox;varying vec3 vFace;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if (abs(vFace.y) < .5) {
          vec2 w = vec2(abs(vFace.x) > .5 ? vBox.z : vBox.x, vBox.y)
            / vec2(${S.janelaEmMetros.x.toFixed(1)}, ${S.janelaEmMetros.y.toFixed(1)});
          vec2 f = fract(w);
          diffuseColor.rgb *= 1. - .3 * step(.25, f.x) * step(f.x, .75) * step(.3, f.y) * step(f.y, .78);
        }`,
      );
  };
  return material;
}

/** Prédios distantes que fecham o horizonte e quase não custam: um único desenho. */
export function acrescentarHorizonte(cena: Scene): () => void {
  const sorteio = criarSorteio(S.semente);
  const geometria = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const material = materialDaJanela();
  const malha = new InstancedMesh(geometria, material, S.quantidade);
  const matriz = new Matrix4();
  const giro = new Quaternion();
  const posicao = new Vector3();
  const tamanho = new Vector3();
  const cor = new Color();
  for (let i = 0; i < S.quantidade; i++) {
    const angulo = (i / S.quantidade) * Math.PI * 2 + sorteio() * 0.05;
    const distancia = S.internoEmMetros + sorteio() * S.espalhamentoEmMetros;
    const largura = S.larguraMinimaEmMetros + sorteio() * S.alcanceDaLarguraEmMetros;
    const altura =
      S.alturaDaBaseEmMetros +
      (distancia - S.internoEmMetros) * S.crescimentoDaAlturaPorMetro +
      sorteio() * sorteio() * S.alcanceDaAlturaEmMetros;
    posicao.set(
      S.xDoCentro + Math.sin(angulo) * distancia,
      0,
      S.zDoCentro + Math.cos(angulo) * distancia,
    );
    giro.setFromAxisAngle(PARA_CIMA, angulo);
    malha.setMatrixAt(i, matriz.compose(posicao, giro, tamanho.set(largura, altura, largura)));
    malha.setColorAt(i, cor.setHSL(0.05 + sorteio() * 0.55, 0.25, 0.6 + sorteio() * 0.18));
  }
  malha.frustumCulled = false;
  cena.add(malha);
  return () => {
    cena.remove(malha);
    geometria.dispose();
    material.dispose();
    malha.dispose();
  };
}
