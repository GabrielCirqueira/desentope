// Uma reserva de cópias do mesmo modelo, desenhadas de uma vez.
import {
  Box3,
  Color,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  type Object3D,
  type Scene,
} from 'three';
import { CAMADA } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

export interface OpcoesDaReservaDaInstancia {
  castShadow: boolean;
  /** Camada de desenho: o que é pequeno fica fora do reflexo da água. */
  area?: number | undefined;
  /** Material próprio (a sujeira usa um com deslocamento de profundidade). */
  material?: Material | undefined;
  /** Monte: a cor da instância guarda o realce e a altura da lama, não uma cor. */
  coberto?: boolean;
}

/**
 * Reserva de instâncias de um modelo. Nasce cheia de espaço e nunca cresce: cada dono (alvo)
 * ocupa um lugar, e trocar de posição ou sair não cria objeto.
 */
export interface ReservaDaInstancia {
  readonly quantidade: number;
  tem(dono: number): boolean;
  /** Põe o dono na reserva, ou só atualiza a posição dele se já estiver. */
  por(dono: number, matriz: Matrix4): void;
  tirar(dono: number): void;
  /** Clareia a instância do dono (e volta ao normal a anterior). `-1` apaga o realce. */
  definirAceso(dono: number, brilho: number): void;
  /** Até que altura, em metros, o dono está coberto de lama. */
  definirCamada(dono: number, metros: number): void;
  /** A altura do modelo, em metros. */
  readonly alturaEmMetros: number;
  limpar(): void;
  dispose(): void;
}

const matrizDoLugar = new Matrix4();
const tom = new Color();

function criarMalhas(
  origem: Object3D,
  capacidade: number,
  opcoes: OpcoesDaReservaDaInstancia,
): { meshes: InstancedMesh[]; partes: Matrix4[] } {
  const meshes: InstancedMesh[] = [];
  const partes: Matrix4[] = [];
  origem.updateMatrixWorld(true);
  origem.traverse((filho) => {
    if (!(filho instanceof Mesh)) return;
    const malha = new InstancedMesh(filho.geometry, opcoes.material ?? filho.material, capacidade);
    // A vista é testada alvo por alvo, em targets-view: o volume único seria o da praça toda.
    malha.frustumCulled = false;
    malha.castShadow = opcoes.castShadow;
    malha.layers.set(opcoes.area ?? 0);
    malha.visible = false;
    // A cor por instância nasce junto, em branco: criá-la só no primeiro realce recompilaria o material.
    malha.setColorAt(0, tom.setScalar(1));
    meshes.push(malha);
    partes.push(filho.matrixWorld.clone());
  });
  return { meshes, partes };
}

function escreverLugar(
  meshes: InstancedMesh[],
  partes: Matrix4[],
  lugar: number,
  matriz: Matrix4,
): void {
  for (const [i, malha] of meshes.entries()) {
    const parte = partes[i];
    if (parte) malha.setMatrixAt(lugar, matrizDoLugar.multiplyMatrices(matriz, parte));
  }
}

/** Muda o realce; no monte, a altura da lama continua. */
function pintarLugar(
  meshes: InstancedMesh[],
  lugar: number,
  brilho: number,
  coberto: boolean,
): void {
  for (const malha of meshes) {
    if (coberto) {
      malha.getColorAt(lugar, tom);
      tom.r = brilho;
    } else tom.setScalar(brilho);
    malha.setColorAt(lugar, tom);
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
  }
}

/** Leva a matriz e a cor de um lugar para outro. */
function copiarLugarDaMalha(meshes: InstancedMesh[], from: number, ate: number): void {
  for (const malha of meshes) {
    malha.getMatrixAt(from, matrizDoLugar);
    malha.setMatrixAt(ate, matrizDoLugar);
    malha.getColorAt(from, tom);
    malha.setColorAt(ate, tom);
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
  }
}

export function criarReservaDaInstancia(
  cena: Scene,
  origem: Object3D,
  capacidade: number,
  donos: number,
  opcoes: OpcoesDaReservaDaInstancia,
): ReservaDaInstancia {
  const { meshes, partes } = criarMalhas(origem, capacidade, opcoes);
  const lugarDe = new Int32Array(donos).fill(-1);
  const donoEm = new Int32Array(capacidade).fill(-1);
  let quantidade = 0;
  for (const malha of meshes) cena.add(malha);

  const escrever = (lugar: number, matriz: Matrix4): void =>
    escreverLugar(meshes, partes, lugar, matriz);
  const pintar = (lugar: number, brilho: number): void =>
    pintarLugar(meshes, lugar, brilho, opcoes.coberto ?? false);
  const copiarLugar = (from: number, ate: number): void => copiarLugarDaMalha(meshes, from, ate);
  const alturaEmMetros = new Box3().setFromObject(origem).max.y;
  let aceso = -1;
  const publicar = (): void => {
    for (const malha of meshes) {
      malha.count = quantidade;
      malha.visible = quantidade > 0;
      malha.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    get quantidade() {
      return quantidade;
    },
    tem: (dono) => (lugarDe[dono] ?? -1) >= 0,
    por(dono, matriz) {
      let lugar = lugarDe[dono] ?? -1;
      if (lugar < 0) {
        if (quantidade >= capacidade) throw new Error(`Reserva cheia: ${capacidade} lugares`);
        lugar = quantidade++;
        lugarDe[dono] = lugar;
        donoEm[lugar] = dono;
      }
      escrever(lugar, matriz);
      publicar();
    },
    alturaEmMetros,
    definirCamada(dono, metros) {
      const lugar = lugarDe[dono] ?? -1;
      if (lugar < 0) return;
      for (const malha of meshes) {
        malha.getColorAt(lugar, tom);
        tom.g = Math.min(1, metros / CAMADA.cheioEmMetros);
        malha.setColorAt(lugar, tom);
        if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
      }
    },
    definirAceso(dono, brilho) {
      const lugar = dono >= 0 ? (lugarDe[dono] ?? -1) : -1;
      const desejado = lugar >= 0 ? dono : -1;
      if (desejado === aceso) return;
      const antes = aceso >= 0 ? (lugarDe[aceso] ?? -1) : -1;
      if (antes >= 0) pintar(antes, 1);
      aceso = desejado;
      if (lugar >= 0) pintar(lugar, brilho);
    },
    tirar(dono) {
      const lugar = lugarDe[dono] ?? -1;
      if (lugar < 0) return;
      const ultimo = quantidade - 1;
      const mover = donoEm[ultimo] ?? -1;
      if (lugar !== ultimo && mover >= 0) {
        // O último ocupa o lugar vago: a reserva fica sempre compacta.
        copiarLugar(ultimo, lugar);
        donoEm[lugar] = mover;
        lugarDe[mover] = lugar;
      }
      donoEm[ultimo] = -1;
      lugarDe[dono] = -1;
      // O lugar de quem sai volta ao branco, para o próximo dono não herdar o realce.
      if (dono === aceso) aceso = -1;
      pintar(ultimo, 1);
      quantidade = ultimo;
      publicar();
    },
    limpar() {
      const lugarAceso = aceso >= 0 ? (lugarDe[aceso] ?? -1) : -1;
      if (lugarAceso >= 0) pintar(lugarAceso, 1);
      aceso = -1;
      lugarDe.fill(-1);
      donoEm.fill(-1);
      quantidade = 0;
      publicar();
    },
    dispose() {
      for (const malha of meshes) {
        cena.remove(malha);
        malha.dispose();
      }
      // O material próprio é nosso; o da paleta é de quem carregou o modelo.
      opcoes.material?.dispose();
    },
  };
}
