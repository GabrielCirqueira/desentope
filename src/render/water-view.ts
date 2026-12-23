import { Color, Mesh, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import { FINALE_VIEW } from '../config/finale';
import type { LowArea } from '../config/layout';
import { WORLD } from '../config/world';
import { WHIRL_FRAGMENT, WHIRL_VERTEX } from './effects/whirlpool';

// Ondas feitas só no material: nenhum vértice se mexe e nada é refletido de verdade.
const VERTEX = /* glsl */ `
#include <fog_pars_vertex>
varying vec3 vWorld;
${WHIRL_VERTEX}
void main() {
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  vWorld.y -= whirlDip(vWorld.xz);
  vec4 mvPosition = viewMatrix * vec4(vWorld, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const FRAGMENT = /* glsl */ `
#include <fog_pars_fragment>
uniform vec3 uColor;
uniform float uOpacity;
uniform float uTime;
varying vec3 vWorld;
${WHIRL_FRAGMENT}
void main() {
  vec2 p = vWorld.xz;
  float wave = sin(p.x * 1.7 + uTime * 0.9) * sin(p.y * 1.3 - uTime * 0.7)
             + 0.5 * sin((p.x + p.y) * 3.1 + uTime * 1.6);
  vec3 view = normalize(cameraPosition - vWorld);
  // De lado, a água reflete mais o céu claro.
  float sheen = pow(1.0 - clamp(view.y, 0.0, 1.0), 3.0);
  vec3 color = uColor * (1.0 + wave * 0.07) + sheen * 0.14;
  color += smoothstep(1.3, 1.5, wave) * 0.04;
  color += whirlStripes(p, uTime);
  gl_FragColor = vec4(color, uOpacity);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

export interface WaterView {
  readonly mesh: Mesh;
  /** Cor da água, para o clima mudar. */
  readonly color: Color;
  update(heightMeters: number, frameSeconds: number): void;
  /** Força do redemoinho, de 0 a 1. */
  setSwirl(strength: number): void;
}

/** A água cobre só a parte baixa da praça. */
export function createWaterView(area: LowArea): WaterView {
  const time = { value: 0 };
  const swirl = { value: 0 };
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      uColor: { value: new Color(WORLD.waterColor) },
      uOpacity: { value: WORLD.waterOpacity },
      uTime: time,
      uSwirl: swirl,
    },
    transparent: true,
    depthWrite: false,
    fog: true,
  });
  const { segments } = FINALE_VIEW.whirlpool;
  const mesh = new Mesh(
    new PlaneGeometry(area.widthMeters, area.depthMeters, segments, segments).rotateX(-Math.PI / 2),
    material,
  );
  mesh.position.set(area.centerX, 0, area.centerZ);
  mesh.renderOrder = 1;

  return {
    mesh,
    color: (material.uniforms.uColor as { value: Color }).value,
    update(heightMeters, frameSeconds) {
      mesh.position.y = heightMeters;
      // Praça seca: sem a folha d'água piscando rente ao piso.
      mesh.visible = heightMeters > 0.02;
      time.value += frameSeconds;
    },
    setSwirl(strength) {
      swirl.value = strength;
    },
  };
}
