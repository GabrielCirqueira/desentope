// A gente da cidade desenhada por instâncias: cada parte de cada modelo sai numa chamada só.
import {
  type BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  type Mesh,
  type Object3D,
  Quaternion,
  Vector3,
} from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { MULTIDAO, SENTADO } from '#configuracao/moradores/moradores-na-tela';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { dobrarParaSentar } from '#desenho/moradores/corpo-sentado';

/** O corpo de uma pessoa neste quadro. Ângulos em radianos. */
export interface Corpo {
  model: NomeDoModelo;
  x: number;
  y: number;
  z: number;
  virado: number;
  /** Tamanho: 0,95 a 1,05, para não parecer cópia. */
  escala: number;
  /** Qual dos tons de roupa. */
  tom: number;
  respirar: number;
  cabeca: number;
  lDoBraco: number;
  rDoBraco: number;
  lDaPerna: number;
  rDaPerna: number;
  /** Cada braço para o lado; negativo, para o meio do corpo. */
  lDaAbertura: number;
  rDaAbertura: number;
  /** A cabeça para baixo. */
  queixo: number;
  /** O quadril fica no assento, e pernas e saia dobram. */
  sentado: boolean;
}

export const corpoDescansando = (modelo: NomeDoModelo, assento: number, tom: number): Corpo => ({
  model: modelo,
  x: 0,
  y: 0,
  z: 0,
  virado: 0,
  escala: 0.95 + ((assento * 7) % 11) / 100,
  tom: tom % MULTIDAO.tons.length,
  respirar: 1,
  cabeca: 0,
  lDoBraco: 0,
  rDoBraco: 0,
  lDaPerna: 0,
  rDaPerna: 0,
  lDaAbertura: 0,
  rDaAbertura: 0,
  queixo: 0,
  sentado: false,
});

interface Parte {
  origem: Mesh;
  malha: InstancedMesh;
  /** A peça só aparece em quem está assim. Sem valor, aparece sempre. */
  sentado?: boolean | undefined;
}

interface Tipo {
  molde: Object3D;
  partes: Parte[];
  quantidade: number;
  /** Altura do quadril no modelo, em metros. */
  quadril: number;
}

const matriz = new Matrix4();
const raiz = new Matrix4();
const virada = new Quaternion();
const paraCima = new Vector3(0, 1, 0);
const lugar = new Vector3();
const tamanho = new Vector3();
const tom = new Color();
const BRANCO = new Color(0xffffff);

/** Braços e cabeça não mudam em quem senta; pernas e corpo (com a saia), sim. */
const NAO_DOBRA = /^(arm-|head)/;

function criarTipo(grupo: Group, modelos: AcervoDeModelos, nome: NomeDoModelo): Tipo {
  const molde = modelos.pegarModeloDaLuz(nome).clone();
  const partes: Parte[] = [];
  const quadril = molde.getObjectByName('leg-l')?.position.y ?? 0;
  const acrescentar = (origem: Mesh, geometria: BufferGeometry, sentado?: boolean): void => {
    const malha = new InstancedMesh(geometria, origem.material, MULTIDAO.assentos);
    malha.frustumCulled = false;
    malha.count = 0;
    // Gente não aparece na água suja: o reflexo dela custava uma chamada por parte.
    malha.layers.set(DESENHO.semReflexoArea);
    grupo.add(malha);
    partes.push({ origem, malha, sentado });
  };
  molde.traverse((no) => {
    const origem = no as Mesh;
    if (!origem.isMesh) return;
    const ehPerna = origem.name.startsWith('leg-');
    if (NAO_DOBRA.test(origem.name)) return acrescentar(origem, origem.geometry);
    acrescentar(origem, origem.geometry, false);
    acrescentar(
      origem,
      dobrarParaSentar(origem.geometry, {
        quadril: ehPerna ? 0 : quadril,
        perna: quadril,
        grossura: ehPerna ? 1 : SENTADO.saiaAchatada,
        emenda: ehPerna ? 0 : SENTADO.emendaDaCinturaEmMetros,
      }),
      true,
    );
  });
  return { molde, partes, quantidade: 0, quadril };
}

function pose(tipo: Tipo, corpo: Corpo): void {
  const girar = (nome: string, angulo: number): void => {
    const parte = tipo.molde.getObjectByName(nome);
    if (!parte) return;
    if (nome === 'head') parte.rotation.y = angulo;
    else parte.rotation.x = angulo;
  };
  girar('head', corpo.cabeca);
  girar('arm-l', corpo.lDoBraco);
  girar('arm-r', corpo.rDoBraco);
  girar('leg-l', corpo.lDaPerna);
  girar('leg-r', corpo.rDaPerna);
  const lDoBraco = tipo.molde.getObjectByName('arm-l');
  const rDoBraco = tipo.molde.getObjectByName('arm-r');
  if (lDoBraco) lDoBraco.rotation.z = -corpo.lDaAbertura;
  if (rDoBraco) rDoBraco.rotation.z = corpo.rDaAbertura;
  const cabeca = tipo.molde.getObjectByName('head');
  if (cabeca) cabeca.rotation.x = corpo.queixo;
  tipo.molde.updateMatrixWorld(true);
}

export function criarMultidao(
  cena: Object3D,
  modelos: AcervoDeModelos,
  nomes: readonly NomeDoModelo[],
) {
  const grupo = new Group();
  grupo.name = 'crowd';
  cena.add(grupo);
  const tipos = new Map(nomes.map((nome) => [nome, criarTipo(grupo, modelos, nome)]));
  return {
    /** Começa um quadro: ninguém desenhado ainda. */
    limpar(): void {
      for (const tipo of tipos.values()) {
        tipo.quantidade = 0;
        for (const { malha } of tipo.partes) malha.count = 0;
      }
    },
    acrescentar(corpo: Corpo): void {
      const tipo = tipos.get(corpo.model);
      if (!tipo || tipo.quantidade >= MULTIDAO.assentos) return;
      pose(tipo, corpo);
      virada.setFromAxisAngle(paraCima, corpo.virado);
      tamanho.set(corpo.escala, corpo.escala * corpo.respirar, corpo.escala);
      const subida = corpo.sentado
        ? SENTADO.assentoEmMetros + SENTADO.coxaEmMetros - tipo.quadril * tamanho.y
        : 0;
      raiz.compose(lugar.set(corpo.x, corpo.y + subida, corpo.z), virada, tamanho);
      tom.setHex(MULTIDAO.tons[corpo.tom] ?? 0xffffff);
      for (const { origem, malha, sentado } of tipo.partes) {
        if (sentado !== undefined && sentado !== corpo.sentado) continue;
        malha.setMatrixAt(malha.count, matriz.multiplyMatrices(raiz, origem.matrixWorld));
        // O rosto e o cabelo ficam como são.
        malha.setColorAt(malha.count, origem.name.startsWith('head') ? BRANCO : tom);
        malha.count++;
      }
      tipo.quantidade++;
    },
    confirmar(): void {
      for (const tipo of tipos.values()) {
        for (const { malha } of tipo.partes) {
          malha.visible = malha.count > 0;
          malha.instanceMatrix.needsUpdate = true;
          if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
        }
      }
    },
  };
}
