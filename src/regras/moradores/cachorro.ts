// O Caramelo: segue a pessoa, aponta raros, procura o osso e espera com o Leo.

import { CACHORRO } from '#configuracao/moradores/bichos';
import { VIDA_DO_PARQUE } from '#configuracao/parque/visitantes';
import { PEDIDO, PEDIDOS } from '#configuracao/pedidos/pedidos';
import { andarContornando, sairDoMonte } from '#regras/moradores/contornar-montes';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarRaroEscondidoPerto } from '#regras/raros/pista-de-raro';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Depois de achado ele segue a pessoa; antes, fica com o Léo ou onde foi perdido. */
export function segueJogador(estado: EstadoDoJogo): boolean {
  const achado = estado.reabertura.cachorroAchado || estado.regiao !== 'plaza';
  return achado && estado.bichos.companhia;
}

export function esperarComLeo(estado: EstadoDoJogo): void {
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
  if (pedido.etapa === 'none' || !PEDIDOS[pedido.regra]?.osso || !monte) return false;
  const { posicaoEmMetros, intervaloDoLatidoEmSegundos } = VIDA_DO_PARQUE.osso;
  const longe = Math.hypot(monte.x - cachorro.x, monte.z - cachorro.z);
  cachorro.sentando = false;
  if (longe > posicaoEmMetros) {
    const velocidade = CACHORRO.troteEmMetrosPorSegundo * dt;
    andarContornando(
      estado,
      cachorro,
      monte.x,
      monte.z,
      Math.min(velocidade, longe - posicaoEmMetros),
      dt,
    );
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

export function seguir(estado: EstadoDoJogo, dt: number, eventos: EventoDoJogo[]): void {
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
    sairDoMonte(estado, cachorro);
    return;
  }
  // O monte pode ter nascido ou voltado em cima dele numa partida aberta.
  sairDoMonte(estado, cachorro);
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
  andarContornando(
    estado,
    cachorro,
    jogador.x,
    jogador.z,
    Math.min(velocidade * dt, longe - CACHORRO.acompanhamentoEmMetros),
    dt,
  );
}
