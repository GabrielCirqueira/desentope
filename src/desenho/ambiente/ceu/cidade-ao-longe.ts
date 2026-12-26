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
import { LOOK } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { FOG_THEN_TONE } from '#desenho/ambiente/materiais/tom-de-cor';

const UP = new Vector3(0, 1, 0);
const { skyline: S } = LOOK;
const LCG_MULTIPLIER = 16_807;
const LCG_MODULUS = 2_147_483_647;

/** Sorteio com semente fixa: a cidade ao longe é a mesma em toda partida. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * LCG_MULTIPLIER) % LCG_MODULUS;
    return state / LCG_MODULUS;
  };
}

/** As janelas nascem no material: a face lateral escurece em retângulos, sem textura. */
function windowMaterial(): MeshLambertMaterial {
  const material = new MeshLambertMaterial({ color: S.color });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBox;varying vec3 vFace;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vBox = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz),
          length(instanceMatrix[2].xyz)) * position;
        vFace = normal;`,
      );
    // É o que mais fica na névoa: ela precisa vir antes do tom, como no resto.
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <tonemapping_fragment>', FOG_THEN_TONE)
      .replace('#include <colorspace_fragment>', '')
      .replace('#include <fog_fragment>', '')
      .replace('#include <common>', '#include <common>\nvarying vec3 vBox;varying vec3 vFace;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if (abs(vFace.y) < .5) {
          vec2 w = vec2(abs(vFace.x) > .5 ? vBox.z : vBox.x, vBox.y)
            / vec2(${S.windowMeters.x.toFixed(1)}, ${S.windowMeters.y.toFixed(1)});
          vec2 f = fract(w);
          diffuseColor.rgb *= 1. - .3 * step(.25, f.x) * step(f.x, .75) * step(.3, f.y) * step(f.y, .78);
        }`,
      );
  };
  return material;
}

/** Prédios distantes que fecham o horizonte e quase não custam: um único desenho. */
export function addSkyline(scene: Scene): () => void {
  const random = createRandom(S.seed);
  const geometry = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const material = windowMaterial();
  const mesh = new InstancedMesh(geometry, material, S.count);
  const matrix = new Matrix4();
  const rotation = new Quaternion();
  const position = new Vector3();
  const size = new Vector3();
  const color = new Color();
  for (let i = 0; i < S.count; i++) {
    const angle = (i / S.count) * Math.PI * 2 + random() * 0.05;
    const distance = S.innerMeters + random() * S.spreadMeters;
    const width = S.minWidthMeters + random() * S.widthRangeMeters;
    const height =
      S.baseHeightMeters +
      (distance - S.innerMeters) * S.heightGrowthPerMeter +
      random() * random() * S.heightRangeMeters;
    position.set(S.centerX + Math.sin(angle) * distance, 0, S.centerZ + Math.cos(angle) * distance);
    rotation.setFromAxisAngle(UP, angle);
    mesh.setMatrixAt(i, matrix.compose(position, rotation, size.set(width, height, width)));
    mesh.setColorAt(i, color.setHSL(0.05 + random() * 0.55, 0.25, 0.6 + random() * 0.18));
  }
  mesh.frustumCulled = false;
  scene.add(mesh);
  return () => {
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
    mesh.dispose();
  };
}
