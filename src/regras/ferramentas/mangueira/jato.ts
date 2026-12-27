// O jato da mangueira: lava o monte, empurra o que é leve e abre um risco no lodo.

import { GESTOS, NIVEIS_DA_FERRAMENTA } from '#configuracao/ferramentas/comum/ferramentas';
import { NIVEIS_DA_MANGUEIRA } from '#configuracao/ferramentas/mangueira/niveis-da-mangueira';
import { CAMERA } from '#configuracao/jogador/camera';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { alcanceDe } from '#regras/ferramentas/comum/gestos';
import { nivelDe, noNivel } from '#regras/ferramentas/comum/marcos-de-nivel';
import { materialDe, podeBeLavado } from '#regras/ferramentas/comum/posse-e-troca';
import { finalOcupado } from '#regras/final/final-ocupado';
import { podeFicarEm } from '#regras/jogador/jogador';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { recolherProximoDaqui } from '#regras/lixo/alvos/grade-de-alvos';
import { usarPorFerramenta } from '#regras/lixo/usar/uma-puxada';
import { empurrarSolto } from '#regras/lodo/empurrar-soltos';
import { lavarLinha } from '#regras/lodo/escovao/pagar-lodo';
import { avisarBlocos, type BlocoFechado } from '#regras/lodo/fechar-bloco';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface EstadoDoJato {
  em: boolean;
  /** Onde a água bate. */
  x: number;
  y: number;
  z: number;
}

export const criarJato = (): EstadoDoJato => ({ em: false, x: 0, y: 0, z: 0 });

const REGRAS = GESTOS.hose;
const proximoDaqui: number[] = [];

/** Há monte neste ponto do jato? Ele para na frente do monte, não no meio. */
function monteEm(estado: EstadoDoJogo, x: number, y: number, z: number): boolean {
  for (const indice of proximoDaqui) {
    const alvo = estado.alvos[indice];
    if (alvo?.tipo !== 'pile' || alvo.pecasRestantes === 0) continue;
    const perto = Math.hypot(alvo.x - x, alvo.z - z) < RAIO_DO_ALVO_EM_METROS.pile * 0.7;
    if (perto && y < alvo.y + REGRAS.topoDoMonteEmMetros) return true;
  }
  return false;
}

/** Anda pela linha do olhar até o chão, um monte ou uma parede. */
function lancarJato(estado: EstadoDoJogo): void {
  const { jato, jogador } = estado;
  const dados = dadosDe(estado);
  const alcance = alcanceDe(estado);
  const plano = Math.cos(jogador.inclinacao);
  const dx = -Math.sin(jogador.giro) * plano;
  const dy = Math.sin(jogador.inclinacao);
  const dz = -Math.cos(jogador.giro) * plano;
  recolherProximoDaqui(estado.alvos, jogador.x, jogador.z, proximoDaqui, alcance);
  // Alagada, a água bate na linha da água, onde o lodo boia.
  const agua = pegarAguaDaPracaEmMetros(estado);
  const olho = jogador.y + CAMERA.alturaDoOlhoEmMetros;
  for (let metros = REGRAS.passoEmMetros; metros <= alcance; metros += REGRAS.passoEmMetros) {
    const x = jogador.x + dx * metros;
    const y = olho + dy * metros;
    const z = jogador.z + dz * metros;
    const chao = Math.max(dados.terreno.alturaEm(x, z) ?? jogador.y, agua);
    const parede = y < REGRAS.topoDaParedeEmMetros && !podeFicarEm(dados, x, z);
    jato.x = x;
    jato.y = Math.max(y, chao);
    jato.z = z;
    if (parede || y <= chao || monteEm(estado, x, y, z)) return;
  }
}

/** O monte sob o jato perde a lama, de cima para baixo. */
function lavarMonte(estado: EstadoDoJogo, alvo: Alvo, dt: number, eventos: EventoDoJogo[]): void {
  if (alvo.lavagem >= 1) return;
  const nivel = estado.ferramentas.niveis.hose ?? 1;
  const velocidade = 1 + (nivel - 1) * NIVEIS_DA_FERRAMENTA.forcaPorNivel;
  alvo.lavagem = Math.min(1, alvo.lavagem + (dt / REGRAS.lavagemEmSegundos) * velocidade);
  if (alvo.lavagem >= 1) eventos.push({ type: 'monteLavado', alvo: alvo.indice });
}

/** Folha e garrafa são leves: andam para longe da pessoa enquanto a água bate nelas. */
function empurrarLuz(estado: EstadoDoJogo, alvo: Alvo, dt: number): void {
  const material = materialDe(alvo);
  if (material !== 'leaves' && material !== 'bottles') return;
  const { jogador } = estado;
  const metros = REGRAS.empurraoEmMetrosPorSegundo * dt;
  empurrarSolto(
    estado,
    alvo,
    alvo.x - Math.sin(jogador.giro) * metros,
    alvo.z - Math.cos(jogador.giro) * metros,
  );
}

/** Tudo que está em volta de onde a água bate; `done` já recebeu a água neste passo. */
function tocarAlvos(
  estado: EstadoDoJogo,
  dt: number,
  eventos: EventoDoJogo[],
  pronto?: Alvo,
): void {
  const { jato } = estado;
  const nivel = nivelDe(estado, 'hose');
  const respingo = noNivel(NIVEIS_DA_MANGUEIRA.respingoEmMetros, nivel);
  const emVolta = nivel >= NIVEIS_DA_MANGUEIRA.emVoltaEm;
  recolherProximoDaqui(estado.alvos, jato.x, jato.z, proximoDaqui);
  for (const indice of proximoDaqui) {
    const alvo = estado.alvos[indice];
    if (!alvo || alvo === pronto || alvo.pecasRestantes === 0) continue;
    if (Math.hypot(alvo.x - jato.x, alvo.z - jato.z) > respingo) continue;
    if (emVolta && podeBeLavado(alvo)) lavarMonte(estado, alvo, dt, eventos);
    if (alvo.tipo === 'loose') empurrarLuz(estado, alvo, dt);
    if (alvo.tipo === 'dirt') usarPorFerramenta(estado, alvo, dt, eventos);
  }
}

/** Reaproveitada a cada passo. */
const fechados: BlocoFechado[] = [];

/** O lodo que a água leva, de um ponto a outro. */
function lavarChao(
  estado: EstadoDoJogo,
  deX: number,
  deZ: number,
  paraX: number,
  paraZ: number,
  larguraEmMetros: number,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const forca = pegarNumerosDe(estado).strength * REGRAS.fatorDoLodo;
  fechados.length = 0;
  lavarLinha(
    estado,
    { deX, deZ, paraX, paraZ, larguraEmMetros, giro: null, strength: forca, dtEmSegundos },
    fechados,
  );
  // O tempo entre um bloco e outro é contado no passo do Escovão, que roda sempre.
  avisarBlocos(estado, fechados, 0, eventos);
}

export function atualizarJato(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  const { jato } = estado;
  const estavaLigado = jato.em;
  const [deX, deZ] = [jato.x, jato.z];
  jato.em = segurado && estado.ferramentas.segurado === 'hose' && !finalOcupado(estado);
  if (!jato.em) return;
  lancarJato(estado);
  const mirado = estado.alvos[estado.alvoDaMira];
  if (mirado && podeBeLavado(mirado)) {
    jato.y = Math.max(jato.y, mirado.y + REGRAS.batidaDoMonteEmMetros);
    lavarMonte(estado, mirado, dt, eventos);
    if (nivelDe(estado, 'hose') >= NIVEIS_DA_MANGUEIRA.emVoltaEm)
      tocarAlvos(estado, dt, eventos, mirado);
    if (nivelDe(estado, 'hose') >= NIVEIS_DA_MANGUEIRA.chaoEm)
      lavarChao(
        estado,
        mirado.x,
        mirado.z,
        mirado.x,
        mirado.z,
        NIVEIS_DA_MANGUEIRA.chaoEmMetros,
        dt,
        eventos,
      );
    return;
  }
  tocarAlvos(estado, dt, eventos);
  const terreno = dadosDe(estado).terreno.alturaEm(jato.x, jato.z);
  const chao = Math.max(terreno ?? 0, pegarAguaDaPracaEmMetros(estado));
  if (terreno === null || jato.y > chao + REGRAS.passoEmMetros) return;
  const largura = noNivel(NIVEIS_DA_MANGUEIRA.linhaEmMetros, nivelDe(estado, 'hose'));
  lavarChao(
    estado,
    estavaLigado ? deX : jato.x,
    estavaLigado ? deZ : jato.z,
    jato.x,
    jato.z,
    largura,
    dt,
    eventos,
  );
}
