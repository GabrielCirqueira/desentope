// O céu guardado numa imagem, para não ser refeito a cada quadro.
import {
  BackSide,
  CubeCamera,
  HalfFloatType,
  Mesh,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  WebGLCubeRenderTarget,
  type WebGLRenderer,
} from 'three';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import type { DesenhoDoCeu } from '#desenho/ambiente/ceu/ceu';

const VERTICE = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

// O alfa da imagem guarda quanto de nuvem há ali, para o sol sumir atrás dela.
const FRAGMENTO = /* glsl */ `
uniform samplerCube uImage;
uniform vec3 uSun;
uniform float uTurn;
varying vec3 vDir;
void main(){
  vec3 n = normalize(vDir);
  float c = cos(uTurn), t = sin(uTurn);
  vec4 sky = textureCube(uImage, vec3(c * n.x - t * n.z, n.y, t * n.x + c * n.z));
  float s = max(dot(n, uSun), 0.);
  vec3 color = sky.rgb + vec3(1., .72, .4) * (pow(s, 8.) * .22 + pow(s, 64.) * .35) * (1. - sky.a * .92);
  color += vec3(1., .9, .7) * smoothstep(.9994, .9998, s) * 8. * (1. - sky.a);
  gl_FragColor = vec4(color, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** O que, ao mudar, pede uma imagem nova. */
function retrato(
  { topo, meio, horizonte, direcaoDoSol }: DesenhoDoCeu,
  cobertura: number,
): number[] {
  return [topo, meio, horizonte]
    .flatMap((cor) => [cor.r, cor.g, cor.b])
    .concat(direcaoDoSol.x, direcaoDoSol.y, direcaoDoSol.z, cobertura);
}

/**
 * As nuvens são calculadas uma vez, numa imagem, e refeitas só quando o clima muda. Na tela sobra
 * uma consulta por pixel; o movimento das nuvens vira um giro lento da imagem.
 */
export function criarImagemDoCeu(desenhista: WebGLRenderer, origem: DesenhoDoCeu): DesenhoDoCeu {
  const pintor = origem.malha.material as ShaderMaterial;
  pintor.defines = { BAKE: '' };
  const pintando = new Scene();
  pintando.add(origem.malha);
  const alvo = new WebGLCubeRenderTarget(OLHAR.imagemDoCeuEmPixels, {
    type: HalfFloatType,
    depthBuffer: false,
  });
  const camera = new CubeCamera(0.1, OLHAR.raioDaCupulaDoCeuEmMetros * 2, alvo);
  const virada = { value: 0 };
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: {
      uImage: { value: alvo.texture },
      uSun: { value: origem.direcaoDoSol },
      uTurn: virada,
    },
  });
  const geometria = new SphereGeometry(OLHAR.raioDaCupulaDoCeuEmMetros, 16, 8);
  const malha = new Mesh(geometria, material);
  malha.frustumCulled = false;
  // Por último entre os sólidos: só pinta os pixels em que o céu aparece.
  malha.renderOrder = 10;

  let cobertura = (pintor.uniforms.uCover as { value: number }).value;
  let pintado: number[] = [];
  const repintar = (): void => {
    const agora = retrato(origem, cobertura);
    const mudanca = Math.max(
      ...agora.map((valor, i) => Math.abs(valor - (pintado[i] ?? Infinity))),
    );
    if (mudanca <= OLHAR.diferencaDoRegravarDoCeu) return;
    pintado = agora;
    camera.update(desenhista, pintando);
  };

  return {
    malha,
    topo: origem.topo,
    meio: origem.meio,
    horizonte: origem.horizonte,
    direcaoDoSol: origem.direcaoDoSol,
    definirCobertura(valor) {
      cobertura = valor;
      origem.definirCobertura(valor);
    },
    passo(quadroEmSegundos) {
      virada.value += quadroEmSegundos * OLHAR.derivaDaNuvemPorSegundo;
      repintar();
    },
    dispose() {
      alvo.dispose();
      geometria.dispose();
      material.dispose();
      origem.dispose();
    },
  };
}
