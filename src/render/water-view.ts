import { Color, Mesh, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import { WORLD } from '../config/world';

// Ondas feitas só no material: nenhum vértice se mexe e nada é refletido de verdade.
const VERTEX = /* glsl */ `
#include <fog_pars_vertex>
varying vec3 vWorld;
void main() {
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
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
void main() {
  vec2 p = vWorld.xz;
  float wave = sin(p.x * 1.7 + uTime * 0.9) * sin(p.y * 1.3 - uTime * 0.7)
             + 0.5 * sin((p.x + p.y) * 3.1 + uTime * 1.6);
  vec3 view = normalize(cameraPosition - vWorld);
  // De lado, a água reflete mais o céu claro.
  float sheen = pow(1.0 - clamp(view.y, 0.0, 1.0), 3.0);
  vec3 color = uColor * (1.0 + wave * 0.07) + sheen * 0.14;
  color += smoothstep(1.3, 1.5, wave) * 0.04;
  gl_FragColor = vec4(color, uOpacity);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

export interface WaterView {
  readonly mesh: Mesh;
  /** Cor da água, para o clima mudar. */
  readonly color: Color;
  update(heightMeters: number, frameSeconds: number): void;
}

export function createWaterView(): WaterView {
  const time = { value: 0 };
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      uColor: { value: new Color(WORLD.waterColor) },
      uOpacity: { value: WORLD.waterOpacity },
      uTime: time,
    },
    transparent: true,
    depthWrite: false,
    fog: true,
  });
  const size = WORLD.plazaSizeMeters;
  const mesh = new Mesh(new PlaneGeometry(size, size).rotateX(-Math.PI / 2), material);
  mesh.renderOrder = 1;

  return {
    mesh,
    color: (material.uniforms.uColor as { value: Color }).value,
    update(heightMeters, frameSeconds) {
      mesh.position.y = heightMeters;
      time.value += frameSeconds;
    },
  };
}
