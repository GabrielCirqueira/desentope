import { CylinderGeometry, Mesh, type Scene, ShaderMaterial, type Vector3 } from 'three';
import { JET } from '#configuracao/ferramentas/comum/sensacao-na-mao';

// Um tubo só, com listras correndo: muito mais barato que um jato feito de partículas.
const VERTEX = /* glsl */ `
uniform float uFan;
varying float vAlong;
varying float vAcross;
void main() {
  vAlong = position.z;
  vAcross = position.x;
  // Em leque, a boca é estreita e só a ponta tem a largura toda.
  vec3 at = position;
  at.x *= mix(1.0, mix(0.12, 1.0, position.z), uFan);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uFan;
varying float vAlong;
varying float vAcross;
void main() {
  float stripe = 0.5 + 0.5 * sin(vAlong * 38.0 - uTime * 30.0);
  gl_FragColor = vec4(mix(vec3(0.55, 0.8, 0.92), vec3(1.0), stripe * stripe), 0.75);
  // As riscas do leque: vários fios de água lado a lado.
  float threads = 0.5 + 0.5 * cos(vAcross * 26.0);
  gl_FragColor.a *= mix(1.0, 0.35 + 0.65 * threads, uFan);
  #include <colorspace_fragment>
}`;

export interface WaterJet {
  /** `widthMeters`: a largura na ponta; 0 é o jato fino de sempre. */
  update(dtSeconds: number, from: Vector3 | null, to: Vector3, widthMeters: number): void;
}

export function createWaterJet(scene: Scene): WaterJet {
  const uniforms = { uTime: { value: 0 }, uFan: { value: 0 } };
  // Deitado no eixo z, começando na origem: basta mirar e esticar.
  const geometry = new CylinderGeometry(1, 0.35, 1, 8, 1, true)
    .translate(0, 0.5, 0)
    .rotateX(Math.PI / 2);
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms,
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
    update(dtSeconds, from, to, widthMeters) {
      mesh.visible = from !== null;
      if (!from) return;
      uniforms.uTime.value += dtSeconds;
      mesh.position.copy(from);
      mesh.lookAt(to);
      const wide = widthMeters > 0;
      const across = wide ? widthMeters / 2 : JET.radiusMeters;
      uniforms.uFan.value = wide ? 1 : 0;
      mesh.scale.set(across, wide ? JET.fanHeightMeters : JET.radiusMeters, from.distanceTo(to));
    },
  };
}
