// A água da praça na tela.
import type { IUniform } from 'three';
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
import { DESENHO_DO_FINAL } from '#configuracao/final/cena-final';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import type { AreaBaixa } from '#configuracao/regioes/mapa';
import { criarReflexo, type Reflexo } from '#desenho/agua/reflexo';
import { FRAGMENTO, VERTICE, W } from '#desenho/agua/sombreador-da-agua';
import { pegarTexturaDoDetalhe } from '#desenho/ambiente/materiais/textura-de-detalhe';
import { SEM_AGUA, UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';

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

/** A folha da água, com o sombreador dela. */
function criarFolhaDaAgua(
  area: AreaBaixa,
  ceu: CeuDaAgua,
  reflexo: Reflexo,
  valores: Record<string, IUniform>,
) {
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      uDetail: { value: pegarTexturaDoDetalhe() },
      uColor: { value: new Color(MUNDO.corDaAgua) },
      uOpacity: { value: MUNDO.opacidadeDaAgua },
      ...valores,
      ...UNIFORMES_DO_LODO,
      uSkyTop: { value: ceu.topo },
      uSkyHorizon: { value: ceu.horizonte },
      ...uniformesDoReflexo(reflexo),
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
  return malha;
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
  const valores = {
    uTime: tempo,
    uHeight: altura,
    uSwirl: redemoinho,
    uSun: sol,
    uCenter: { value: centro },
    uHalf: { value: meio },
  };
  const malha = criarFolhaDaAgua(area, ceu, reflexo, valores);
  UNIFORMES_DO_LODO.uLugarDaAgua.value.set(centro.x, centro.y, meio.x, meio.y);

  return {
    malha,
    cor: (malha.material.uniforms.uColor as { value: Color }).value,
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
      UNIFORMES_DO_LODO.uLugarDaAgua.value.set(centro.x, centro.y, meio.x, meio.y);
    },
    atualizar(alturaEmMetros, quadroEmSegundos, direcaoDoSol) {
      malha.position.y = alturaEmMetros;
      altura.value = alturaEmMetros;
      // Praça seca: sem a folha d'água piscando rente ao piso.
      malha.visible = alturaEmMetros > W.visivelAcimaEmMetros;
      UNIFORMES_DO_LODO.uAguaDaLama.value = malha.visible ? alturaEmMetros : SEM_AGUA;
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
      malha.material.dispose();
    },
  };
}
