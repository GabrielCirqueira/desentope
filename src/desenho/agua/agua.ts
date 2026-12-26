// A água da praça na tela.
import {
  Color,
  Frustum,
  Matrix4,
  Mesh,
  type PerspectiveCamera,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector2,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { MUNDO } from '#configuracao/agua/agua-na-tela';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { DESENHO_DO_FINAL } from '#configuracao/final/cena-final';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import type { AreaBaixa } from '#configuracao/regioes/mapa';
import { criarReflexo, type Reflexo } from '#desenho/agua/reflexo';
import { pegarTexturaDoDetalhe } from '#desenho/ambiente/materiais/textura-de-detalhe';
import { NEBLINA_ENTAO_TOM } from '#desenho/ambiente/materiais/tom-de-cor';
import { FRAGMENTO_DO_REDEMOINHO, VERTICE_DO_REDEMOINHO } from '#desenho/efeitos/redemoinho';
import { GLSL_DO_LODO, UNIFORMES_DO_LODO } from '#desenho/lodo/lodo';

const W = OLHAR.water;
const g = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : `${n}`);

const VERTICE = /* glsl */ `
#include <fog_pars_vertex>
uniform mat4 uReflectMatrix;
varying vec3 vWorld;
varying vec4 vReflect;
${VERTICE_DO_REDEMOINHO}
void main() {
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  vWorld.y -= whirlDip(vWorld.xz);
  vReflect = uReflectMatrix * vec4(vWorld, 1.0);
  vec4 mvPosition = viewMatrix * vec4(vWorld, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const FRAGMENTO = /* glsl */ `
#include <fog_pars_fragment>
uniform sampler2D uReflection, uDetail;
uniform float uReflectOn, uOpacity, uTime, uHeight;
uniform vec3 uColor, uSun, uSkyTop, uSkyHorizon;
uniform vec2 uCenter, uHalf;
varying vec3 vWorld;
varying vec4 vReflect;
${FRAGMENTO_DO_REDEMOINHO}
${GLSL_DO_LODO}
void main() {
  // Duas ondinhas da imagem de detalhe, andando em direções diferentes.
  vec2 a = texture2D(uDetail, vWorld.xz * ${g(W.escalaDaOndulacao * 0.19)} + uTime * vec2(.008, .005)).ba;
  vec2 b = texture2D(uDetail, vWorld.zx * ${g(W.escalaDaOndulacao * 0.31)} - uTime * vec2(.006, .01)).ab;
  float dist = distance(cameraPosition, vWorld), k = 1. / (1. + dist * .07);
  vec2 q = (a + b - 1.) * k;
  vec3 n = normalize(vec3(q.x * .24, 1., q.y * .24));
  vec3 v = normalize(cameraPosition - vWorld);
  float fresnel = .03 + .97 * pow(1. - max(dot(n, v), 0.), 4.2);
  vec3 r = reflect(-v, n);
  vec3 skyOnly = mix(uSkyHorizon, uSkyTop, smoothstep(0., .6, r.y));
  vec2 uv = vReflect.xy / vReflect.w + q * ${g(W.forcaDaOndulacao)};
  vec3 mirror = mix(skyOnly, texture2D(uReflection, uv).rgb, uReflectOn);
  vec3 body = mix(uColor * ${g(W.fatorRaso)}, uColor * ${g(W.fatorFundo)}, smoothstep(.05, .9, 1. - v.y));
  float patches = texture2D(uDetail, vWorld.xz * .09).g;
  body *= .82 + .3 * patches;
  float glint = pow(max(dot(r, uSun), 0.), 220.);
  vec3 color = mix(body * .62, mirror, clamp(fresnel * 1.05, 0., .9)) + vec3(1., .86, .62) * glint * 5.;
  float edge = min(uHalf.x - abs(vWorld.x - uCenter.x), uHalf.y - abs(vWorld.z - uCenter.y));
  float foam = smoothstep(${g(W.espumaEmMetros)}, 0., edge + (a.x - .5) * .14);
  color = mix(color, vec3(.86, .93, .92), foam * .5);
  float alpha = max(mix(uOpacity * .72, .97, clamp(fresnel * 1.6, 0., 1.)), foam * .7);
  // Até poucos centímetros vira poça: a água some em manchas, com a borda irregular.
  float puddle = uHeight < ${g(W.pocaEmMetros)}
    ? clamp(uHeight / ${g(W.pocaEmMetros)} * 1.6 + (patches - .6) * 1.6, 0., 1.) : 1.;
  color += whirlStripes(vWorld.xz, uTime);
  // Na parte alagada o lodo é uma nata na superfície, com uma linha de espuma na borda.
  float sludge = sludgeAt(vWorld.xz + q * .12);
  if (sludge > 0.) {
    vec3 scum = sludgeColor() * vec3(.62, .72, .5) * (.9 + .5 * max(n.y, 0.)) + mirror * fresnel * .18;
    color = mix(color, scum, sludge);
    color = mix(color, vec3(.6, .58, .48), sludge * (1. - sludge) * 2.2);
    alpha = mix(alpha, 1., sludge);
  }
  gl_FragColor = vec4(color, alpha * puddle);
  ${NEBLINA_ENTAO_TOM}
}`;

export interface DesenhoDaAgua {
  readonly malha: Mesh;
  /** Cor da água, para o clima mudar. */
  readonly cor: Color;
  definirArea(area: AreaBaixa): void;
  atualizar(alturaEmMetros: number, quadroEmSegundos: number, direcaoDoSol: Vector3): void;
  /** Força do redemoinho, de 0 a 1. */
  definirRedemoinho(forca: number): void;
  /** Desenha o reflexo, no nível em que a água o tem. */
  refletir(cena: Scene, camera: PerspectiveCamera): void;
  dispose(): void;
}

export interface CeuDaAgua {
  topo: Color;
  horizonte: Color;
}

const frustum = new Frustum();
const projecaoDoDesenho = new Matrix4();

function veAgua(camera: PerspectiveCamera, agua: Mesh): boolean {
  camera.updateMatrixWorld();
  projecaoDoDesenho.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  // O recorte usa a esfera em volta da folha d'água, que já acompanha a altura dela.
  return frustum.setFromProjectionMatrix(projecaoDoDesenho).intersectsObject(agua);
}

function uniformesDoReflexo(reflexo: Reflexo) {
  return {
    uReflection: { value: reflexo.textura },
    uReflectMatrix: { value: reflexo.matriz },
    uReflectOn: { value: 1 },
  };
}

/** A água cobre só a parte baixa da praça e reflete o que está acima dela. */
export function criarDesenhoDaAgua(
  area: AreaBaixa,
  ceu: CeuDaAgua,
  desenhista: WebGLRenderer,
  qualidade: AjusteDaQualidade['reflexo'],
): DesenhoDaAgua {
  const reflexo = criarReflexo(desenhista, qualidade);
  const tempo = { value: 0 };
  const redemoinho = { value: 0 };
  const altura = { value: 0 };
  const sol = { value: new Vector3(0, 1, 0) };
  const larguraDaBase = area.larguraEmMetros;
  const profundidadeDaBase = area.profundidadeEmMetros;
  const centro = new Vector2(area.xDoCentro, area.zDoCentro);
  const meio = new Vector2(area.larguraEmMetros / 2, area.profundidadeEmMetros / 2);
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      uDetail: { value: pegarTexturaDoDetalhe() },
      uColor: { value: new Color(MUNDO.corDaAgua) },
      uOpacity: { value: MUNDO.opacidadeDaAgua },
      uTime: tempo,
      uHeight: altura,
      uSwirl: redemoinho,
      uSun: sol,
      uSkyTop: { value: ceu.topo },
      uSkyHorizon: { value: ceu.horizonte },
      uCenter: { value: centro },
      uHalf: { value: meio },
      ...uniformesDoReflexo(reflexo),
      ...UNIFORMES_DO_LODO,
    },
    transparent: true,
    depthWrite: false,
    fog: true,
  });
  const { trechos } = DESENHO_DO_FINAL.redemoinho;
  const malha = new Mesh(
    new PlaneGeometry(area.larguraEmMetros, area.profundidadeEmMetros, trechos, trechos).rotateX(
      -Math.PI / 2,
    ),
    material,
  );
  malha.position.set(area.xDoCentro, 0, area.zDoCentro);
  malha.renderOrder = 1;

  return {
    malha,
    cor: (material.uniforms.uColor as { value: Color }).value,
    definirArea(proximo) {
      malha.position.x = proximo.xDoCentro;
      malha.position.z = proximo.zDoCentro;
      malha.scale.set(
        proximo.larguraEmMetros / larguraDaBase,
        1,
        proximo.profundidadeEmMetros / profundidadeDaBase,
      );
      centro.set(proximo.xDoCentro, proximo.zDoCentro);
      meio.set(proximo.larguraEmMetros / 2, proximo.profundidadeEmMetros / 2);
    },
    atualizar(alturaEmMetros, quadroEmSegundos, direcaoDoSol) {
      malha.position.y = alturaEmMetros;
      altura.value = alturaEmMetros;
      // Praça seca: sem a folha d'água piscando rente ao piso.
      malha.visible = alturaEmMetros > W.visivelAcimaEmMetros;
      tempo.value += quadroEmSegundos;
      sol.value.copy(direcaoDoSol);
    },
    definirRedemoinho(forca) {
      redemoinho.value = forca;
    },
    refletir(cena, camera) {
      // Sem água na tela, o reflexo não precisa ser refeito.
      if (malha.visible && veAgua(camera, malha)) {
        reflexo.desenhar(cena, camera, malha.position.y, malha);
      }
    },
    dispose() {
      reflexo.dispose();
      malha.geometry.dispose();
      material.dispose();
    },
  };
}
