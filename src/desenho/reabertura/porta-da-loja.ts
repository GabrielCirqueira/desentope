// A porta fechada de uma loja (F14): as tábuas que soltam, giram e caem, o cartaz que voa, a lama
// que escorre e a porta de aço que sobe.
import { Box3, type Mesh, type Object3D, Vector3 } from 'three';
import { LOJA } from '#configuracao/reabertura/lojas';
import { DESENHO_DA_REABERTURA as VIEW } from '#configuracao/regioes/portoes-na-tela';

interface Solto {
  malha: Object3D;
  casa: Vector3;
  /** Segundos desde que se soltou, ou -1. */
  segundos: number;
}

export interface PortaDaLoja {
  fechado: Object3D;
  tabuas: (Solto | null)[];
  cartaz: Solto | null;
  mud: Solto | null;
  portaDeEnrolar: Solto | null;
  /** A altura do alto da porta de aço, para ela encolher para cima. */
  topoDaPortaDeEnrolar: number;
}

/** Põe o meio da peça na origem dela, para ela girar sobre si mesma. */
function afrouxar(fechado: Object3D, nome: string, centralizado: boolean): Solto | null {
  const malha = fechado.getObjectByName(nome) as Mesh | undefined;
  if (!malha?.geometry) return null;
  if (centralizado) {
    malha.geometry = malha.geometry.clone();
    malha.geometry.computeBoundingBox();
    const meio = (malha.geometry.boundingBox as Box3).getCenter(new Vector3());
    malha.geometry.translate(-meio.x, -meio.y, -meio.z);
    malha.position.add(meio);
  }
  return { malha, casa: malha.position.clone(), segundos: -1 };
}

export function criarPortaDaLoja(fechado: Object3D): PortaDaLoja {
  const portaDeEnrolar = afrouxar(fechado, 'shutter', false);
  const topo = portaDeEnrolar
    ? new Box3().setFromObject(portaDeEnrolar.malha).max.y - fechado.position.y
    : 0;
  return {
    fechado,
    tabuas: Array.from({ length: LOJA.tabuas }, (_, k) =>
      afrouxar(fechado, `plank-${k + 1}`, true),
    ),
    cartaz: afrouxar(fechado, 'poster', true),
    mud: afrouxar(fechado, 'mud', false),
    portaDeEnrolar,
    topoDaPortaDeEnrolar: topo,
  };
}

/** Anda o relógio de uma peça solta; `settled` é a partida que já abriu com ela fora. */
function passo(parte: Solto, sumido: boolean, assentado: boolean, dt: number): number {
  if (!sumido) parte.segundos = -1;
  else if (parte.segundos < 0) parte.segundos = assentado ? Number.POSITIVE_INFINITY : 0;
  else parte.segundos += dt;
  return parte.segundos;
}

/** Solta, a tábua gira, cai no chão, fica um tempo e some. */
function cairTabua(parte: Solto, k: number, segundos: number): void {
  const { malha, casa } = parte;
  const t = Math.min(1, Math.max(0, segundos) / VIEW.quedaDaTabuaEmSegundos);
  const queda = t * t;
  malha.visible = segundos < VIEW.quedaDaTabuaEmSegundos + VIEW.ficadaDaTabuaEmSegundos;
  const chao = VIEW.chaoDaTabuaEmMetros;
  malha.position.set(
    casa.x,
    casa.y + (chao - casa.y) * queda,
    casa.z + VIEW.tabuaParaForaEmMetros * t,
  );
  const lado = k % 2 === 0 ? 1 : -1;
  malha.rotation.set((-Math.PI / 2) * queda, 0, lado * VIEW.rodopioDaTabuaEmRadianos * t);
}

/** O cartaz sai voando da porta. */
function voarCartaz(parte: Solto, segundos: number): void {
  const { malha, casa } = parte;
  const t = Math.min(1, Math.max(0, segundos) / VIEW.quedaDoCartazEmSegundos);
  malha.visible = t < 1;
  const [x, y, z] = VIEW.vooDoCartaz;
  malha.position.set(casa.x + x * t, casa.y + y * Math.sin(Math.PI * t * 0.8), casa.z + z * t);
  malha.rotation.set(
    t * VIEW.rodopioDoCartazEmRadianos,
    t * VIEW.rodopioDoCartazEmRadianos * 0.6,
    0,
  );
}

/** A lama escorre devagar para o chão. */
function deslizarLama(parte: Solto, segundos: number): void {
  const t = Math.min(1, Math.max(0, segundos) / VIEW.deslizeDaLamaEmSegundos);
  parte.malha.position.y = parte.casa.y - VIEW.afundarDaLamaEmMetros * t * t;
  parte.malha.scale.set(1 + VIEW.parteDoEspalhamentoDaLama * t, 1, 1);
}

/** `planks` já soltas; `rise` de 0 a 1 é o quanto a porta subiu. */
export function atualizarPortaDaLoja(
  porta: PortaDaLoja,
  tabuas: number,
  subida: number,
  assentado: boolean,
  dt: number,
): void {
  for (const [k, parte] of porta.tabuas.entries()) {
    if (parte) cairTabua(parte, k, passo(parte, tabuas > k, assentado, dt));
  }
  const todos = tabuas >= LOJA.tabuas;
  if (porta.cartaz) voarCartaz(porta.cartaz, passo(porta.cartaz, todos, assentado, dt));
  if (porta.mud) deslizarLama(porta.mud, passo(porta.mud, todos, assentado, dt));
  if (!porta.portaDeEnrolar) return;
  const aberto = passo(porta.portaDeEnrolar, subida >= 1, assentado, dt);
  const rolado = Math.max(0, Math.min(1, aberto / VIEW.portaDeEnrolarAbertaEmSegundos));
  const segurado = Math.min(1, subida) * VIEW.parteDaSeguradaDaPortaDeEnrolar;
  // Aberta, continua de onde a força a deixou até enrolar de todo.
  const parte =
    aberto < 0
      ? segurado
      : VIEW.parteDaSeguradaDaPortaDeEnrolar + (1 - VIEW.parteDaSeguradaDaPortaDeEnrolar) * rolado;
  const { malha, casa } = porta.portaDeEnrolar;
  // Enrolada de todo, some; as tábuas no chão ficam mais um pouco.
  malha.visible = aberto < VIEW.portaDeEnrolarAbertaEmSegundos;
  const escala = Math.max(VIEW.parteRoladaDaPortaDeEnrolar, 1 - parte);
  malha.scale.y = escala;
  // Enrola no alto: encolhe e sobe junto, para o vão abrir de baixo para cima.
  malha.position.y = casa.y + (porta.topoDaPortaDeEnrolar - casa.y) * (1 - escala);
}
