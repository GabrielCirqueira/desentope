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
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import { pegarTexturaDoDetalhe } from '#desenho/ambiente/materiais/textura-de-detalhe';
import { GLSL_DO_LODO, UNIFORMES_DO_LODO } from '#desenho/lodo/lodo';
import type { Alvo } from '#regras/lixo/alvos/alvos';

const VERTICE = /* glsl */ `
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

const FRAGMENTO = /* glsl */ `
#include <fog_pars_fragment>
uniform sampler2D uDetail;
${GLSL_DO_LODO}
varying vec3 vWorld;
varying vec2 vDisc;
void main() {
  float edge = length(vDisc) + (texture2D(uDetail, vWorld.xz * .7).b - .5) * .3;
  float ring = smoothstep(.45, .8, edge) * (1. - smoothstep(.85, 1., edge));
  float alpha = ring * sludgeAt(vWorld.xz) * ${SENSACAO.pile.forcaDaMarca.toFixed(2)};
  if (alpha < .01) discard;
  gl_FragColor = vec4(vec3(.012, .007, .003), alpha);
  #include <fog_fragment>
}`;

const QUANTIDADE_DE_MONTES = AREAS.reduce((soma, area) => soma + area.montes, 0);
const matriz = new Matrix4();

export function criarMarcasDoMonte(cena: Scene) {
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: UniformsUtils.merge([UniformsLib.fog]),
    transparent: true,
    depthWrite: false,
    fog: true,
    polygonOffset: true,
    polygonOffsetFactor: DESENHO.fatorDoDesvioDoPoligonoDaSujeira,
    polygonOffsetUnits: DESENHO.unidadesDoDesvioDoPoligonoDaSujeira,
  });
  Object.assign(
    material.uniforms,
    { uDetail: { value: pegarTexturaDoDetalhe() } },
    UNIFORMES_DO_LODO,
  );
  const geometria = new CircleGeometry(1, 28).rotateX(-Math.PI / 2);
  const malha = new InstancedMesh(geometria, material, QUANTIDADE_DE_MONTES);
  malha.count = 0;
  malha.frustumCulled = false;
  // Depois da água: desenhada antes, a água passaria por cima dela.
  malha.renderOrder = 1;
  cena.add(malha);
  let mostrado: readonly Alvo[] | null = null;
  let aguaMostrada = Number.NaN;
  const raio = RAIO_DO_ALVO_EM_METROS.pile * SENSACAO.pile.fatorDoRaioDaMarca;

  return {
    /** Os montes não saem do lugar: só muda com outra partida ou quando a água desce. A marca fica
     * na linha d'água enquanto o piso está coberto: embaixo da água turva ninguém a veria. */
    atualizar(alvos: readonly Alvo[], aguaEmMetros: number): void {
      const mesmo = Math.abs(aguaEmMetros - aguaMostrada) <= DESENHO.passoDaAguaEmMetros;
      if (alvos === mostrado && mesmo) return;
      mostrado = alvos;
      aguaMostrada = aguaEmMetros;
      let quantidade = 0;
      for (const alvo of alvos) {
        if (alvo.tipo !== 'pile' || quantidade >= QUANTIDADE_DE_MONTES) continue;
        matriz
          .makeScale(raio, 1, raio)
          .setPosition(
            alvo.x,
            Math.max(alvo.y, aguaEmMetros) + SENSACAO.pile.elevacaoDaMarcaEmMetros,
            alvo.z,
          );
        malha.setMatrixAt(quantidade++, matriz);
      }
      malha.count = quantidade;
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
