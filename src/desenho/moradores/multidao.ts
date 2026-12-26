// A gente da cidade desenhada por instâncias: cada parte de cada modelo sai numa chamada só (F17).
import {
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
import { MULTIDAO } from '#configuracao/moradores/moradores-na-tela';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';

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
  /** Braços abertos para os lados, para aparecerem quando sobem. */
  abertura: number;
}

export const corpoDescansando = (modelo: NomeDoModelo, assento: number): Corpo => ({
  model: modelo,
  x: 0,
  y: 0,
  z: 0,
  virado: 0,
  escala: 0.95 + ((assento * 7) % 11) / 100,
  tom: assento % MULTIDAO.tons.length,
  respirar: 1,
  cabeca: 0,
  lDoBraco: 0,
  rDoBraco: 0,
  lDaPerna: 0,
  rDaPerna: 0,
  abertura: 0,
});

interface Tipo {
  molde: Object3D;
  partes: { origem: Mesh; malha: InstancedMesh }[];
  quantidade: number;
}

const matriz = new Matrix4();
const raiz = new Matrix4();
const virada = new Quaternion();
const paraCima = new Vector3(0, 1, 0);
const lugar = new Vector3();
const tamanho = new Vector3();
const tom = new Color();

function criarTipo(grupo: Group, modelos: AcervoDeModelos, nome: NomeDoModelo): Tipo {
  const molde = modelos.pegarModeloDaLuz(nome).clone();
  const partes: Tipo['partes'] = [];
  molde.traverse((no) => {
    const origem = no as Mesh;
    if (!origem.isMesh) return;
    const malha = new InstancedMesh(origem.geometry, origem.material, MULTIDAO.assentos);
    malha.frustumCulled = false;
    malha.count = 0;
    // Gente não aparece na água suja: o reflexo dela custava uma chamada por parte (F43).
    malha.layers.set(DESENHO.semReflexoArea);
    grupo.add(malha);
    partes.push({ origem, malha });
  });
  return { molde, partes, quantidade: 0 };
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
  if (lDoBraco) lDoBraco.rotation.z = -corpo.abertura;
  if (rDoBraco) rDoBraco.rotation.z = corpo.abertura;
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
      for (const tipo of tipos.values()) tipo.quantidade = 0;
    },
    acrescentar(corpo: Corpo): void {
      const tipo = tipos.get(corpo.model);
      if (!tipo || tipo.quantidade >= MULTIDAO.assentos) return;
      pose(tipo, corpo);
      virada.setFromAxisAngle(paraCima, corpo.virado);
      tamanho.set(corpo.escala, corpo.escala * corpo.respirar, corpo.escala);
      raiz.compose(lugar.set(corpo.x, corpo.y, corpo.z), virada, tamanho);
      tom.setHex(MULTIDAO.tons[corpo.tom] ?? 0xffffff);
      for (const { origem, malha } of tipo.partes) {
        malha.setMatrixAt(tipo.quantidade, matriz.multiplyMatrices(raiz, origem.matrixWorld));
        malha.setColorAt(tipo.quantidade, tom);
      }
      tipo.quantidade++;
    },
    confirmar(): void {
      for (const tipo of tipos.values()) {
        for (const { malha } of tipo.partes) {
          malha.count = tipo.quantidade;
          malha.visible = tipo.quantidade > 0;
          malha.instanceMatrix.needsUpdate = true;
          if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
        }
      }
    },
  };
}
