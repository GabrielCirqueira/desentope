// O céu, com as nuvens e o sol.
import {
  BackSide,
  CircleGeometry,
  Color,
  Fog,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { MOMENTOS } from '#configuracao/ambiente/clima';
import { ILUMINACAO } from '#configuracao/ambiente/luz-fixa';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { criarImagemDoCeu } from '#desenho/ambiente/ceu/imagem-do-ceu';
import { GLSL_DO_RUIDO_DO_VALOR, UNIFORME_DO_RUIDO } from '#desenho/ambiente/materiais/ruido';

const RUIDO = /* glsl */ `
${GLSL_DO_RUIDO_DO_VALOR}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;

const VERTICE = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const FRAGMENTO = /* glsl */ `
uniform float uTime, uCover;
uniform vec3 uSun, uTop, uMid, uHorizon, uCloud, uCloudShade;
varying vec3 vDir;
${RUIDO}
void main(){
  vec3 n = normalize(vDir);
  float y = max(n.y, 0.);
  vec3 c = mix(uHorizon, uMid, smoothstep(0., .22, y));
  c = mix(c, uTop, smoothstep(.16, .85, y));
  float s = max(dot(n, uSun), 0.);
  // Na imagem guardada o sol fica de fora: ele é desenhado na hora, para não girar com as nuvens.
  #ifndef BAKE
  c += vec3(1., .72, .4) * (pow(s, 8.) * .22 + pow(s, 64.) * .35);
  #endif
  vec2 p = n.xz / (n.y + .16) * 1.15 + uTime;
  float a = fbm(p * 1.3), b = fbm(p * 1.3 + uSun.xz * .16);
  float k = smoothstep(1. - uCover, 1. - uCover + .13, a) * smoothstep(.02, .2, n.y);
  vec3 cc = mix(uCloud * 1.08, uCloudShade, clamp((b - 1. + uCover) * 3.2, 0., 1.));
  cc += vec3(1., .8, .55) * pow(s, 6.) * .3;
  c = mix(c, cc, k * .92);
  #ifdef BAKE
  gl_FragColor = vec4(c, k);
  #else
  c += vec3(1., .9, .7) * smoothstep(.9994, .9998, s) * 8. * (1. - k);
  gl_FragColor = vec4(c, 1.);
  #endif
  #include <colorspace_fragment>
}`;

/** O que o clima muda no céu a cada momento. */
export interface DesenhoDoCeu {
  readonly malha: Mesh;
  readonly topo: Color;
  readonly meio: Color;
  readonly horizonte: Color;
  readonly direcaoDoSol: Vector3;
  definirCobertura(cobertura: number): void;
  passo(quadroEmSegundos: number): void;
  dispose(): void;
}

export function criarCeu(): DesenhoDoCeu {
  const primeiro = MOMENTOS[0];
  const tempo = { value: 0 };
  const cobertura = { value: primeiro?.coberturaDaNuvem ?? 0.5 };
  const topo = new Color(primeiro?.corDoTopoDoCeu);
  const meio = new Color(primeiro?.corDoCeu);
  const horizonte = new Color(primeiro?.corDoHorizonte);
  const direcaoDoSol = new Vector3(0, 1, 0);
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: {
      uNoise: UNIFORME_DO_RUIDO,
      uTime: tempo,
      uCover: cobertura,
      uSun: { value: direcaoDoSol },
      uTop: { value: topo },
      uMid: { value: meio },
      uHorizon: { value: horizonte },
      uCloud: { value: new Color(OLHAR.corDaNuvem) },
      uCloudShade: { value: new Color(OLHAR.corDaSombraDaNuvem) },
    },
  });
  const { largura, altura } = OLHAR.trechosDaCupulaDoCeu;
  const geometria = new SphereGeometry(OLHAR.raioDaCupulaDoCeuEmMetros, largura, altura);
  const malha = new Mesh(geometria, material);
  malha.frustumCulled = false;
  // Por último entre os sólidos: só calcula as nuvens nos pixels em que o céu aparece.
  malha.renderOrder = 10;
  return {
    malha,
    topo,
    meio,
    horizonte,
    direcaoDoSol,
    definirCobertura(valor) {
      cobertura.value = valor;
    },
    passo(quadroEmSegundos) {
      tempo.value += quadroEmSegundos * OLHAR.derivaDaNuvemPorSegundo;
    },
    dispose() {
      geometria.dispose();
      material.dispose();
    },
  };
}

/** A luz que o céu dá aos materiais com reflexo: gerada uma vez e guardada na cena. */
function acrescentarAmbiente(cena: Scene, desenhista: WebGLRenderer): () => void {
  const ceu = criarCeu();
  const terreno = new Mesh(
    new CircleGeometry(OLHAR.raioDoTerrenoDoAmbienteEmMetros, 32).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: OLHAR.corDoTerrenoDoAmbiente }),
  );
  terreno.position.y = OLHAR.yDoTerrenoDoAmbienteEmMetros;
  const cenaDoAmbiente = new Scene();
  cenaDoAmbiente.add(ceu.malha, terreno);
  const gerador = new PMREMGenerator(desenhista);
  const alvo = gerador.fromScene(cenaDoAmbiente, OLHAR.sigmaDoDesfoqueDoAmbiente);
  cena.environment = alvo.texture;
  gerador.dispose();
  ceu.dispose();
  terreno.geometry.dispose();
  terreno.material.dispose();
  return () => alvo.dispose();
}

/** O céu em cúpula, a névoa e o ambiente. O clima muda as cores depois (weather.ts). */
export function acrescentarCeu(cena: Scene, desenhista: WebGLRenderer): DesenhoDoCeu {
  const ceu = criarImagemDoCeu(desenhista, criarCeu());
  cena.add(ceu.malha);
  cena.background = new Color(ILUMINACAO.corDoCeu);
  cena.fog = new Fog(
    ILUMINACAO.corDoCeu,
    ILUMINACAO.neblinaPertoEmMetros,
    ILUMINACAO.neblinaLongeEmMetros,
  );
  const soltarAmbiente = acrescentarAmbiente(cena, desenhista);
  return {
    ...ceu,
    dispose() {
      soltarAmbiente();
      ceu.dispose();
    },
  };
}
