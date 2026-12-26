// Onde estão o cachorro e o gato e o que fazem. Não são salvos: voltam sozinhos.

import { JOGADOR } from '#configuracao/jogador/corpo';
import { BICHOS, CACHORRO, GATO } from '#configuracao/moradores/bichos';
import { VIDA_DO_PARQUE } from '#configuracao/parque/visitantes';
import { PEDIDO, PEDIDOS } from '#configuracao/pedidos/pedidos';
import { temLodoEm } from '#regras/lodo/lodo';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarRaroEscondidoPerto } from '#regras/raros/pista-de-raro';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface Bicho {
  mostrado: boolean;
  x: number;
  z: number;
  virado: number;
  andando: boolean;
  /** Segundos que faltam do carinho. */
  acariciado: number;
}

export interface EstadoDosBichos {
  dog: Bicho & {
    sentando: boolean;
    /** Segundos que faltam apontando; acima de zero, ele está parado olhando o raro. */
    apontando: number;
    esperaDoPonto: number;
  };
  cat: Bicho & { ponto: number; dormindo: boolean; fugindo: boolean; moverEspera: number };
  /** A opção "Cachorro acompanha". */
  companhia: boolean;
  estavaSegurado: boolean;
}

const bicho = (): Bicho => ({
  mostrado: false,
  x: 0,
  z: 0,
  virado: 0,
  andando: false,
  acariciado: 0,
});

export const criarBichos = (): EstadoDosBichos => ({
  dog: { ...bicho(), sentando: false, apontando: 0, esperaDoPonto: 0 },
  cat: {
    ...bicho(),
    ponto: 0,
    dormindo: true,
    fugindo: false,
    moverEspera: GATO.segundosParaMoverIntervalo,
  },
  companhia: true,
  estavaSegurado: false,
});

/** Anda até o ponto sem atravessar o que tem corpo; devolve quanto ainda falta. */
function andarPara(
  estado: EstadoDoJogo,
  corpo: Bicho,
  x: number,
  z: number,
  passo: number,
): number {
  const dx = x - corpo.x;
  const dz = z - corpo.z;
  const esquerda = Math.hypot(dx, dz);
  corpo.andando = esquerda > 0.05 && passo > 0;
  if (!corpo.andando) return esquerda;
  const parte = Math.min(1, passo / esquerda);
  const proximoX = corpo.x + dx * parte;
  const proximoZ = corpo.z + dz * parte;
  const { obstaculos } = dadosDe(estado);
  corpo.virado = Math.atan2(dx, dz);
  if (!obstaculos.batidas(proximoX, proximoZ)) {
    corpo.x = proximoX;
    corpo.z = proximoZ;
  } else if (!obstaculos.batidas(proximoX, corpo.z)) corpo.x = proximoX;
  else if (!obstaculos.batidas(corpo.x, proximoZ)) corpo.z = proximoZ;
  else corpo.andando = false;
  return esquerda * (1 - parte);
}

/** Depois de achado ele segue a pessoa; antes, fica com o Léo ou onde foi perdido. */
function segueJogador(estado: EstadoDoJogo): boolean {
  const achado = estado.reabertura.cachorroAchado || estado.regiao !== 'plaza';
  return achado && estado.bichos.companhia;
}

function esperarComLeo(estado: EstadoDoJogo): void {
  const { dog: cachorro } = estado.bichos;
  const leo = poseDoMorador(estado, 'leo');
  cachorro.mostrado = leo !== null;
  if (!leo) return;
  const achado = estado.reabertura.cachorroAchado || estado.regiao !== 'plaza';
  const [xDoPonto, zDoPonto] = PEDIDO.xzDoPonto[1] ?? [0, 0];
  cachorro.x = achado ? leo.x - Math.sin(leo.virado) : xDoPonto;
  cachorro.z = achado ? leo.z - Math.cos(leo.virado) : zDoPonto;
  cachorro.virado = achado ? leo.virado : 0.8;
  cachorro.andando = achado && leo.andando;
  cachorro.sentando = !cachorro.andando;
}

/** Para, late duas vezes e olha para o raro que ainda falta. */
function apontar(estado: EstadoDoJogo, dt: number, eventos: EventoDoJogo[]): boolean {
  const { dog: cachorro } = estado.bichos;
  cachorro.esperaDoPonto -= dt;
  if (cachorro.apontando > 0) {
    const antes = CACHORRO.pontoEmSegundos - cachorro.apontando;
    cachorro.apontando -= dt;
    const segundo = CACHORRO.latidoDoSegundoEmSegundos;
    if (antes < segundo && antes + dt >= segundo) eventos.push({ type: 'cachorroLatiu' });
    return true;
  }
  if (cachorro.esperaDoPonto > 0) return false;
  const raro = pegarRaroEscondidoPerto(estado, CACHORRO.pontoEmMetros, cachorro);
  if (!raro) return false;
  cachorro.apontando = CACHORRO.pontoEmSegundos;
  cachorro.esperaDoPonto = CACHORRO.intervaloDoPontoEmSegundos;
  cachorro.virado = Math.atan2(raro.x - cachorro.x, raro.z - cachorro.z);
  cachorro.andando = false;
  cachorro.sentando = false;
  eventos.push({ type: 'cachorroLatiu' });
  return true;
}

/** No pedido do osso ele vai até o monte, para e late olhando para ele. */
function procurarOsso(estado: EstadoDoJogo, dt: number, eventos: EventoDoJogo[]): boolean {
  const { dog: cachorro } = estado.bichos;
  const { pedido } = estado.reabertura;
  const monte = estado.alvos[pedido.indiceDoAlvo];
  if (pedido.etapa !== 'accepted' || !PEDIDOS[pedido.regra]?.osso || !monte) return false;
  const { posicaoEmMetros, intervaloDoLatidoEmSegundos } = VIDA_DO_PARQUE.osso;
  const longe = Math.hypot(monte.x - cachorro.x, monte.z - cachorro.z);
  cachorro.sentando = false;
  if (longe > posicaoEmMetros) {
    const velocidade = CACHORRO.troteEmMetrosPorSegundo * dt;
    andarPara(estado, cachorro, monte.x, monte.z, Math.min(velocidade, longe - posicaoEmMetros));
    if (cachorro.andando) return true;
  }
  cachorro.andando = false;
  cachorro.virado = Math.atan2(monte.x - cachorro.x, monte.z - cachorro.z);
  cachorro.esperaDoPonto -= dt;
  if (cachorro.esperaDoPonto <= 0) {
    cachorro.esperaDoPonto = intervaloDoLatidoEmSegundos;
    eventos.push({ type: 'cachorroLatiu' });
  }
  return true;
}

function seguir(estado: EstadoDoJogo, dt: number, eventos: EventoDoJogo[]): void {
  const { dog: cachorro } = estado.bichos;
  const { jogador, movimento } = estado;
  const longe = Math.hypot(jogador.x - cachorro.x, jogador.z - cachorro.z);
  if (!cachorro.mostrado || longe > CACHORRO.puloDepoisEmMetros) {
    cachorro.mostrado = true;
    // Atrás da pessoa; se ali há um canteiro ou uma parede, no lugar dela.
    const x = jogador.x + Math.sin(jogador.giro) * 1.5;
    const z = jogador.z + Math.cos(jogador.giro) * 1.5;
    const bloqueado = dadosDe(estado).obstaculos.batidas(x, z);
    cachorro.x = bloqueado ? jogador.x : x;
    cachorro.z = bloqueado ? jogador.z : z;
    return;
  }
  if (procurarOsso(estado, dt, eventos) || apontar(estado, dt, eventos)) return;
  const ainda = Math.hypot(movimento.vx, movimento.vz) < CACHORRO.aindaEmMetrosPorSegundo;
  // A folga evita que um resto de conta o deixe andando parado, sem nunca sentar.
  if (longe <= CACHORRO.acompanhamentoEmMetros + 0.1) {
    cachorro.andando = false;
    // Vira para a pessoa uma vez, ao sentar; depois fica quieto.
    if (ainda && !cachorro.sentando)
      cachorro.virado = Math.atan2(jogador.x - cachorro.x, jogador.z - cachorro.z);
    cachorro.sentando = ainda;
    return;
  }
  cachorro.sentando = false;
  const velocidade =
    longe > CACHORRO.corridaDepoisEmMetros
      ? CACHORRO.corridaEmMetrosPorSegundo
      : CACHORRO.troteEmMetrosPorSegundo;
  andarPara(
    estado,
    cachorro,
    jogador.x,
    jogador.z,
    Math.min(velocidade * dt, longe - CACHORRO.acompanhamentoEmMetros),
  );
}

/** O primeiro lugar limpo a partir de `from`; fugindo, o mais longe da pessoa. */
function proximoPonto(estado: EstadoDoJogo, from: number, fugindo: boolean): number {
  const pontos = GATO.pontos[estado.regiao];
  const limpo = pontos
    .map((ponto, indice) => ({ ponto, indice }))
    .filter(
      ({ ponto }) => estado.regiao !== 'plaza' || !temLodoEm(estado.lodo, ponto[0], ponto[1]),
    );
  if (limpo.length === 0) return from;
  if (!fugindo) return (limpo.find(({ indice }) => indice > from) ?? limpo[0])?.indice ?? from;
  const { jogador } = estado;
  const longe = ([x, z]: readonly [number, number]) => Math.hypot(x - jogador.x, z - jogador.z);
  return [...limpo].sort((a, b) => longe(b.ponto) - longe(a.ponto))[0]?.indice ?? from;
}

function assustado(estado: EstadoDoJogo): boolean {
  const { jogador, movimento, bichos } = estado;
  const correndo =
    Math.hypot(movimento.vx, movimento.vz) > JOGADOR.caminhadaEmMetrosPorSegundo * 1.15;
  return (
    correndo && Math.hypot(jogador.x - bichos.cat.x, jogador.z - bichos.cat.z) < GATO.sustoEmMetros
  );
}

function moverGato(estado: EstadoDoJogo, dt: number): void {
  const { cat: gato } = estado.bichos;
  const pontos = GATO.pontos[estado.regiao];
  // O gato aparece depois do primeiro conserto.
  const era = gato.mostrado;
  gato.mostrado = estado.reabertura.consertado.some(Boolean);
  if (!gato.mostrado) return;
  if (!era) {
    gato.ponto = proximoPonto(estado, -1, false);
    [gato.x, gato.z] = pontos[gato.ponto] ?? [0, 0];
  }
  gato.moverEspera -= dt;
  const fuga = !gato.fugindo && assustado(estado);
  if (fuga || gato.moverEspera <= 0) {
    gato.ponto = proximoPonto(estado, gato.ponto, fuga);
    gato.fugindo = fuga;
    gato.moverEspera = GATO.segundosParaMoverIntervalo;
  }
  const [x, z] = pontos[gato.ponto] ?? [gato.x, gato.z];
  const velocidade = gato.fugindo ? GATO.fugaEmMetrosPorSegundo : GATO.caminhadaEmMetrosPorSegundo;
  const esquerda = andarPara(estado, gato, x, z, velocidade * dt);
  // Encostou em alguma coisa: dorme ali mesmo.
  gato.dormindo = esquerda < 0.2 || !gato.andando;
  if (gato.dormindo) gato.fugindo = gato.andando = false;
}

/** E perto de um deles faz carinho. */
function pincelada(estado: EstadoDoJogo, segurarE: boolean, eventos: EventoDoJogo[]): void {
  const { bichos, jogador } = estado;
  const toque = segurarE && !bichos.estavaSegurado;
  bichos.estavaSegurado = segurarE;
  if (!toque) return;
  for (const quem of ['dog', 'cat'] as const) {
    const corpo = bichos[quem];
    if (
      !corpo.mostrado ||
      Math.hypot(jogador.x - corpo.x, jogador.z - corpo.z) > BICHOS.bichoEmMetros
    )
      continue;
    corpo.acariciado = BICHOS.bichoEmSegundos;
    eventos.push({ type: 'bichoAcariciado', bicho: quem });
    return;
  }
}

export function atualizarBichos(
  estado: EstadoDoJogo,
  segurarE: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  const { bichos } = estado;
  if (segueJogador(estado)) seguir(estado, dt, eventos);
  else esperarComLeo(estado);
  moverGato(estado, dt);
  pincelada(estado, segurarE, eventos);
  bichos.dog.acariciado -= dt;
  bichos.cat.acariciado -= dt;
}
