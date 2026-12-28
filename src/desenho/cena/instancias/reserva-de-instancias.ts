// Uma reserva de cópias do mesmo modelo, desenhadas de uma vez.
import { Box3, type Matrix4, type Object3D, type Scene } from 'three';
import {
  copiarLugarDaMalha,
  criarMalhas,
  escreverLugar,
  type OpcoesDaReservaDaInstancia,
  pintarCamada,
  pintarLugar,
  publicarMalhas,
  soltarMalhas,
} from '#desenho/cena/instancias/malhas-da-reserva';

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

/** Passa o dono do último lugar para o lugar vago. Verdadeiro se havia quem passar. */
function trocarDono(
  lugarDe: Int32Array,
  donoEm: Int32Array,
  lugar: number,
  ultimo: number,
): boolean {
  const mover = donoEm[ultimo] ?? -1;
  const passa = lugar !== ultimo && mover >= 0;
  if (passa) {
    donoEm[lugar] = mover;
    lugarDe[mover] = lugar;
  }
  donoEm[ultimo] = -1;
  return passa;
}

/** O realce de um dono por vez: acende o novo e devolve o anterior à cor de sempre. */
function criarRealce(lugarDe: Int32Array, pintar: (lugar: number, brilho: number) => void) {
  let aceso = -1;
  let brilhoAceso = 1;
  const lugarDoDono = (dono: number): number => (dono >= 0 ? (lugarDe[dono] ?? -1) : -1);
  const apagar = (): void => {
    const lugar = lugarDoDono(aceso);
    if (lugar >= 0) pintar(lugar, 1);
    aceso = -1;
  };
  return {
    apagar,
    definir(dono: number, brilho: number): void {
      const lugar = lugarDoDono(dono);
      const desejado = lugar >= 0 ? dono : -1;
      if (desejado === aceso && brilho === brilhoAceso) return;
      brilhoAceso = brilho;
      apagar();
      aceso = desejado;
      if (lugar >= 0) pintar(lugar, brilho);
    },
    esquecer(dono: number): void {
      if (dono === aceso) aceso = -1;
    },
  };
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

  const pintar = (lugar: number, brilho: number): void =>
    pintarLugar(meshes, lugar, brilho, opcoes.coberto ?? false);
  const alturaEmMetros = new Box3().setFromObject(origem).max.y;
  const realce = criarRealce(lugarDe, pintar);
  const publicar = (): void => publicarMalhas(meshes, quantidade);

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
      escreverLugar(meshes, partes, lugar, matriz);
      publicar();
    },
    alturaEmMetros,
    definirCamada(dono, metros) {
      const lugar = lugarDe[dono] ?? -1;
      if (lugar < 0) return;
      pintarCamada(meshes, lugar, metros);
    },
    definirAceso: realce.definir,
    tirar(dono) {
      const lugar = lugarDe[dono] ?? -1;
      if (lugar < 0) return;
      const ultimo = quantidade - 1;
      // O último ocupa o lugar vago: a reserva fica sempre compacta.
      if (trocarDono(lugarDe, donoEm, lugar, ultimo)) copiarLugarDaMalha(meshes, ultimo, lugar);
      lugarDe[dono] = -1;
      // O lugar de quem sai volta ao branco, para o próximo dono não herdar o realce.
      realce.esquecer(dono);
      pintar(ultimo, 1);
      quantidade = ultimo;
      publicar();
    },
    limpar() {
      realce.apagar();
      lugarDe.fill(-1);
      donoEm.fill(-1);
      quantidade = 0;
      publicar();
    },
    dispose() {
      soltarMalhas(cena, meshes);
      // O material próprio é nosso; o da paleta é de quem carregou o modelo.
      opcoes.material?.dispose();
    },
  };
}
