import {
  HalfFloatType,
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
import { LOOK } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import type { QualityPreset } from '#configuracao/qualidade/niveis';

export interface Reflection {
  readonly texture: Texture;
  /** Leva um ponto do mundo até a posição dele na imagem do reflexo. */
  readonly matrix: Matrix4;
  /** Desenha a cena espelhada pela água. A água some durante o desenho. */
  render(scene: Scene, camera: PerspectiveCamera, waterMeters: number, water: Mesh): void;
  dispose(): void;
}

const UP = new Vector3(0, 1, 0);
const plane = new Plane();
const clip = new Vector4();
const corner = new Vector4();
const position = new Vector3();
const target = new Vector3();
const up = new Vector3();
const rotation = new Matrix4();
const size = new Vector2();

/** A projeção só enxerga o que está acima da água: o resto é cortado pelo plano dela. */
function clipBelow(mirror: PerspectiveCamera, waterMeters: number): void {
  plane
    .set(UP, -(waterMeters - LOOK.water.clipOffsetMeters))
    .applyMatrix4(mirror.matrixWorldInverse);
  clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
  const e = mirror.projectionMatrix.elements;
  corner.set(
    (Math.sign(clip.x) + (e[8] ?? 0)) / (e[0] ?? 1),
    (Math.sign(clip.y) + (e[9] ?? 0)) / (e[5] ?? 1),
    -1,
    (1 + (e[10] ?? 0)) / (e[14] ?? 1),
  );
  clip.multiplyScalar(2 / clip.dot(corner));
  e[2] = clip.x;
  e[6] = clip.y;
  e[10] = clip.z + 1;
  e[14] = clip.w;
}

/** A câmera do outro lado da água, olhando para onde a principal olha, espelhada. */
function placeMirror(
  mirror: PerspectiveCamera,
  main: PerspectiveCamera,
  waterMeters: number,
): void {
  main.updateMatrixWorld();
  position.setFromMatrixPosition(main.matrixWorld);
  rotation.extractRotation(main.matrixWorld);
  target.set(0, 0, -1).applyMatrix4(rotation).add(position);
  up.set(0, 1, 0).applyMatrix4(rotation);
  mirror.position.set(position.x, 2 * waterMeters - position.y, position.z);
  up.y *= -1;
  target.y = 2 * waterMeters - target.y;
  mirror.up.copy(up);
  mirror.lookAt(target);
  mirror.far = main.far;
  mirror.updateMatrixWorld();
  mirror.projectionMatrix.copy(main.projectionMatrix);
}

export function createReflection(
  renderer: WebGLRenderer,
  quality: QualityPreset['reflection'],
): Reflection {
  const buffer = new WebGLRenderTarget(2, 2, {
    type: HalfFloatType,
  });
  const matrix = new Matrix4();
  const mirror = new PerspectiveCamera();

  function fitSize(): void {
    renderer.getDrawingBufferSize(size);
    const width = quality.widthPixels;
    const height = Math.max(2, Math.round((width * size.y) / size.x));
    if (buffer.width !== width || buffer.height !== height) buffer.setSize(width, height);
  }

  let frame = 0;

  return {
    texture: buffer.texture,
    matrix,
    render(scene, camera, waterMeters, water) {
      // Quadro em que a sombra se refaz já é o mais caro: o reflexo fica para o seguinte (F42).
      if (renderer.shadowMap.needsUpdate) return;
      // Nos quadros do meio fica a imagem anterior, com a matriz com que ela foi desenhada.
      if (frame++ % quality.everyFrames !== 0) return;
      fitSize();
      placeMirror(mirror, camera, waterMeters);
      matrix
        .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
        .multiply(mirror.projectionMatrix)
        .multiply(mirror.matrixWorldInverse);
      clipBelow(mirror, waterMeters);
      const previous = renderer.getRenderTarget();
      water.visible = false;
      renderer.setRenderTarget(buffer);
      renderer.clear();
      renderer.render(scene, mirror);
      renderer.setRenderTarget(previous);
      water.visible = true;
    },
    dispose() {
      buffer.dispose();
    },
  };
}
