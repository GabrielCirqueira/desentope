// A imagem do que a água reflete.
import {
  HalfFloatType,
  LinearMipmapLinearFilter,
  Matrix4,
  type Mesh,
  PerspectiveCamera,
  Plane,
  type Scene,
  type Texture,
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';

export interface Reflexo {
  readonly textura: Texture;
  /** Leva um ponto do mundo até a posição dele na imagem do reflexo. */
  readonly matriz: Matrix4;
  /** Desenha a cena espelhada pela água. A água some durante o desenho. */
  desenhar(cena: Scene, camera: PerspectiveCamera, aguaEmMetros: number, agua: Mesh): void;
  dispose(): void;
}

const PARA_CIMA = new Vector3(0, 1, 0);
const plano = new Plane();
const recorte = new Vector4();
const canto = new Vector4();
const posicao = new Vector3();
const alvo = new Vector3();
const paraCima = new Vector3();
const giro = new Matrix4();
const tamanho = new Vector2();

/** A projeção só enxerga o que está acima da água: o resto é cortado pelo plano dela. */
function cortarAbaixo(espelho: PerspectiveCamera, aguaEmMetros: number): void {
  plano
    .set(PARA_CIMA, -(aguaEmMetros - OLHAR.water.desvioDoRecorteEmMetros))
    .applyMatrix4(espelho.matrixWorldInverse);
  recorte.set(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
  const e = espelho.projectionMatrix.elements;
  canto.set(
    (Math.sign(recorte.x) + (e[8] ?? 0)) / (e[0] ?? 1),
    (Math.sign(recorte.y) + (e[9] ?? 0)) / (e[5] ?? 1),
    -1,
    (1 + (e[10] ?? 0)) / (e[14] ?? 1),
  );
  recorte.multiplyScalar(2 / recorte.dot(canto));
  e[2] = recorte.x;
  e[6] = recorte.y;
  e[10] = recorte.z + 1;
  e[14] = recorte.w;
}

/** A câmera do outro lado da água, olhando para onde a principal olha, espelhada. */
function colocarEspelho(
  espelho: PerspectiveCamera,
  principal: PerspectiveCamera,
  aguaEmMetros: number,
): void {
  principal.updateMatrixWorld();
  posicao.setFromMatrixPosition(principal.matrixWorld);
  giro.extractRotation(principal.matrixWorld);
  alvo.set(0, 0, -1).applyMatrix4(giro).add(posicao);
  paraCima.set(0, 1, 0).applyMatrix4(giro);
  espelho.position.set(posicao.x, 2 * aguaEmMetros - posicao.y, posicao.z);
  paraCima.y *= -1;
  alvo.y = 2 * aguaEmMetros - alvo.y;
  espelho.up.copy(paraCima);
  espelho.lookAt(alvo);
  espelho.far = principal.far;
  espelho.updateMatrixWorld();
  espelho.projectionMatrix.copy(principal.projectionMatrix);
}

export function criarReflexo(
  desenhista: WebGLRenderer,
  qualidade: AjusteDaQualidade['reflexo'],
): Reflexo {
  const memoria = new WebGLRenderTarget(2, 2, {
    type: HalfFloatType,
    // As cópias menores são o borrado da água.
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  });
  const matriz = new Matrix4();
  const espelho = new PerspectiveCamera();

  function caberTamanho(): void {
    desenhista.getDrawingBufferSize(tamanho);
    const largura = qualidade.larguraEmPixels;
    const altura = Math.max(2, Math.round((largura * tamanho.y) / tamanho.x));
    if (memoria.width !== largura || memoria.height !== altura) memoria.setSize(largura, altura);
  }

  let quadro = 0;

  return {
    textura: memoria.texture,
    matriz,
    desenhar(cena, camera, aguaEmMetros, agua) {
      // Quadro em que a sombra se refaz já é o mais caro: o reflexo fica para o seguinte.
      if (desenhista.shadowMap.needsUpdate) return;
      // Nos quadros do meio fica a imagem anterior, com a matriz com que ela foi desenhada.
      if (quadro++ % qualidade.quadrosDoIntervalo !== 0) return;
      caberTamanho();
      colocarEspelho(espelho, camera, aguaEmMetros);
      matriz
        .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
        .multiply(espelho.projectionMatrix)
        .multiply(espelho.matrixWorldInverse);
      cortarAbaixo(espelho, aguaEmMetros);
      const anterior = desenhista.getRenderTarget();
      agua.visible = false;
      desenhista.setRenderTarget(memoria);
      desenhista.clear();
      desenhista.render(cena, espelho);
      desenhista.setRenderTarget(anterior);
      agua.visible = true;
    },
    dispose() {
      memoria.dispose();
    },
  };
}
