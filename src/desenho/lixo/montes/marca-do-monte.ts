// Onde havia um monte fica uma marca escura de borda no lodo, até aquele chão ser limpo.
import {
  CircleGeometry,
  InstancedMesh,
  Matrix4,
  type Scene,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
} from 'three';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { TARGET_RADIUS_METERS } from '#configuracao/lixo/espalhamento';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';
import { DRAW } from '#configuracao/qualidade/distancia-de-desenho';
import { getDetailTexture } from '#desenho/ambiente/materiais/textura-de-detalhe';
import { SLUDGE_GLSL, SLUDGE_UNIFORMS } from '#desenho/lodo/lodo';
import type { Target } from '#regras/lixo/alvos/alvos';

const VERTEX = /* glsl */ `
#include <fog_pars_vertex>
varying vec3 vWorld;
varying vec2 vDisc;
void main() {
  vDisc = position.xz;
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.);
  vWorld = world.xyz;
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const FRAGMENT = /* glsl */ `
#include <fog_pars_fragment>
uniform sampler2D uDetail;
${SLUDGE_GLSL}
varying vec3 vWorld;
varying vec2 vDisc;
void main() {
  float edge = length(vDisc) + (texture2D(uDetail, vWorld.xz * .7).b - .5) * .3;
  float ring = smoothstep(.45, .8, edge) * (1. - smoothstep(.85, 1., edge));
  float alpha = ring * sludgeAt(vWorld.xz) * ${FEEL.pile.markStrength.toFixed(2)};
  if (alpha < .01) discard;
  gl_FragColor = vec4(vec3(.012, .007, .003), alpha);
  #include <fog_fragment>
}`;

const PILE_COUNT = AREAS.reduce((sum, area) => sum + area.piles, 0);
const matrix = new Matrix4();

export function createPileMarks(scene: Scene) {
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: UniformsUtils.merge([UniformsLib.fog]),
    transparent: true,
    depthWrite: false,
    fog: true,
    polygonOffset: true,
    polygonOffsetFactor: DRAW.dirtPolygonOffsetFactor,
    polygonOffsetUnits: DRAW.dirtPolygonOffsetUnits,
  });
  Object.assign(material.uniforms, { uDetail: { value: getDetailTexture() } }, SLUDGE_UNIFORMS);
  const geometry = new CircleGeometry(1, 28).rotateX(-Math.PI / 2);
  const mesh = new InstancedMesh(geometry, material, PILE_COUNT);
  mesh.count = 0;
  mesh.frustumCulled = false;
  // Depois da água: desenhada antes, a água passaria por cima dela.
  mesh.renderOrder = 1;
  scene.add(mesh);
  let shown: readonly Target[] | null = null;
  let shownWater = Number.NaN;
  const radius = TARGET_RADIUS_METERS.pile * FEEL.pile.markRadiusFactor;

  return {
    /** Os montes não saem do lugar: só muda com outra partida ou quando a água desce. A marca fica
     * na linha d'água enquanto o piso está coberto: embaixo da água turva ninguém a veria. */
    update(targets: readonly Target[], waterMeters: number): void {
      const same = Math.abs(waterMeters - shownWater) <= DRAW.waterStepMeters;
      if (targets === shown && same) return;
      shown = targets;
      shownWater = waterMeters;
      let count = 0;
      for (const target of targets) {
        if (target.kind !== 'pile' || count >= PILE_COUNT) continue;
        matrix
          .makeScale(radius, 1, radius)
          .setPosition(
            target.x,
            Math.max(target.y, waterMeters) + FEEL.pile.markLiftMeters,
            target.z,
          );
        mesh.setMatrixAt(count++, matrix);
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
