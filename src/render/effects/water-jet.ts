import { CylinderGeometry, Mesh, type Scene, ShaderMaterial, type Vector3 } from 'three';
import { JET } from '../../config/tool-feel';

// Um tubo só, com listras correndo: muito mais barato que um jato feito de partículas.
const VERTEX = /* glsl */ `
varying float vAlong;
void main() {
  vAlong = position.z;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform float uTime;
varying float vAlong;
void main() {
  float stripe = 0.5 + 0.5 * sin(vAlong * 38.0 - uTime * 30.0);
  gl_FragColor = vec4(mix(vec3(0.55, 0.8, 0.92), vec3(1.0), stripe * stripe), 0.75);
  #include <colorspace_fragment>
}`;

export interface WaterJet {
  update(dtSeconds: number, from: Vector3 | null, to: Vector3): void;
}

export function createWaterJet(scene: Scene): WaterJet {
  const time = { value: 0 };
  // Deitado no eixo z, começando na origem: basta mirar e esticar.
  const geometry = new CylinderGeometry(1, 0.35, 1, 8, 1, true)
    .translate(0, 0.5, 0)
    .rotateX(Math.PI / 2);
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: { uTime: time },
    transparent: true,
    depthWrite: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.visible = false;
  mesh.frustumCulled = false;
  // Depois da água da praça, que é transparente e senão o cobriria.
  mesh.renderOrder = 3;
  scene.add(mesh);

  return {
    update(dtSeconds, from, to) {
      mesh.visible = from !== null;
      if (!from) return;
      time.value += dtSeconds;
      mesh.position.copy(from);
      mesh.lookAt(to);
      mesh.scale.set(JET.radiusMeters, JET.radiusMeters, from.distanceTo(to));
    },
  };
}
