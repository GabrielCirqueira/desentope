// O jato de água da mangueira.
import { CylinderGeometry, Mesh, type Scene, ShaderMaterial, type Vector3 } from 'three';
import { JATO } from '#configuracao/ferramentas/comum/sensacao-na-mao';

// Um tubo só, com listras correndo: muito mais barato que um jato feito de partículas.
const VERTICE = /* glsl */ `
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

const FRAGMENTO = /* glsl */ `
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

export interface JatoDaAgua {
  /** `widthMeters`: a largura na ponta; 0 é o jato fino de sempre. */
  atualizar(
    dtEmSegundos: number,
    from: Vector3 | null,
    ate: Vector3,
    larguraEmMetros: number,
  ): void;
}

export function criarJatoDaAgua(cena: Scene): JatoDaAgua {
  const uniformes = { uTime: { value: 0 }, uFan: { value: 0 } };
  // Deitado no eixo z, começando na origem: basta mirar e esticar.
  const geometria = new CylinderGeometry(1, 0.35, 1, 8, 1, true)
    .translate(0, 0.5, 0)
    .rotateX(Math.PI / 2);
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: uniformes,
    transparent: true,
    depthWrite: false,
  });
  const malha = new Mesh(geometria, material);
  malha.visible = false;
  malha.frustumCulled = false;
  // Depois da água da praça, que é transparente e senão o cobriria.
  malha.renderOrder = 3;
  cena.add(malha);

  return {
    atualizar(dtEmSegundos, from, ate, larguraEmMetros) {
      malha.visible = from !== null;
      if (!from) return;
      uniformes.uTime.value += dtEmSegundos;
      malha.position.copy(from);
      malha.lookAt(ate);
      const largo = larguraEmMetros > 0;
      const deLado = largo ? larguraEmMetros / 2 : JATO.raioEmMetros;
      uniformes.uFan.value = largo ? 1 : 0;
      malha.scale.set(
        deLado,
        largo ? JATO.alturaDoLequeEmMetros : JATO.raioEmMetros,
        from.distanceTo(ate),
      );
    },
  };
}
