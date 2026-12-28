// O que só os níveis altos fazem sozinhos: o abalo e a rachadura da marreta, o segundo objeto do
// gancho e o monte de garrafas que o pegador esvazia.

import { USOS_ALTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { NIVEIS_DO_GANCHO } from '#configuracao/ferramentas/gancho/niveis-do-gancho';
import { NIVEIS_DA_MARRETA } from '#configuracao/ferramentas/golpe/niveis-da-marreta';
import { NIVEIS_DO_PEGADOR } from '#configuracao/ferramentas/pegador/niveis-do-pegador';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { marcasAltas } from '#regras/ferramentas/comum/gestos';
import { nivelDe, noNivel } from '#regras/ferramentas/comum/marcos-de-nivel';
import { materialDe, tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import type { Alvo, Potencia } from '#regras/lixo/alvos/alvo';
import { usarAlvo } from '#regras/lixo/alvos/regra-por-tipo';
import { aplicarDano } from '#regras/lixo/alvos/tirar-pecas';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { totalDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const quebravel = (estado: EstadoDoJogo, alvo: Alvo): boolean =>
  alvo.pecasRestantes > 0 &&
  (alvo.tipo === 'pile' || alvo.tipo === 'big') &&
  areasParaLiberar(estado, alvo) === 0;

/** Marreta nos marcos 15 e 20: a batida abala os montes e objetos grandes por perto. */
export function molharVizinhos(
  estado: EstadoDoJogo,
  batida: Alvo,
  potencia: Potencia,
  eventos: EventoDoJogo[],
): void {
  const marcas = estado.ferramentas.segurado === 'sledgehammer' ? marcasAltas(estado) : 0;
  if (marcas === 0) return;
  const raio = USOS_ALTOS.respingoDaMarretaEmMetros * marcas;
  const parte = { ...potencia, strength: potencia.strength * USOS_ALTOS.parteDoRespingoDaMarreta };
  for (const outro of estado.alvos) {
    if (outro === batida || !quebravel(estado, outro)) continue;
    if (Math.hypot(outro.x - batida.x, outro.z - batida.z) > raio) continue;
    usarAlvo(estado, outro, parte, eventos);
  }
}

/** Marreta 5 a 14: o monte mais próximo sente o golpe e solta de 1 a 3 peças. */
export function abalarVizinho(estado: EstadoDoJogo, batida: Alvo, eventos: EventoDoJogo[]): void {
  const nivel = nivelDe(estado, 'sledgehammer');
  // Do 15 em diante o abalo maior, em `molharVizinhos`, já cobre este.
  if (estado.ferramentas.segurado !== 'sledgehammer' || marcasAltas(estado) > 0) return;
  const pecas = noNivel(NIVEIS_DA_MARRETA.pecasDoAbalo, nivel);
  if (pecas === 0) return;
  let vizinho: Alvo | null = null;
  let menos: number = NIVEIS_DA_MARRETA.abaloEmMetros;
  for (const outro of estado.alvos) {
    if (outro === batida || outro.tipo !== 'pile' || !quebravel(estado, outro)) continue;
    const metros = Math.hypot(outro.x - batida.x, outro.z - batida.z);
    if (metros > menos) continue;
    vizinho = outro;
    menos = metros;
  }
  const area = dadosDe(estado).areas[vizinho?.area ?? -1];
  if (!vizinho || !area) return;
  const { capacidade, alcanceEmMetros } = pegarNumerosDe(estado);
  const forca = pecas * area.resistencia * REGRAS_DO_ALVO.pile.fatorDaResistencia;
  usarAlvo(estado, vizinho, { strength: forca, capacidade, alcanceEmMetros }, eventos);
}

/** A força que acaba com o alvo de uma vez. */
function forcaCheia(estado: EstadoDoJogo, alvo: Alvo): number {
  if (alvo.tipo === 'big') return totalDoGrande(dadosDe(estado), alvo);
  const area = dadosDe(estado).areas[alvo.area];
  if (!area) return 0;
  return alvo.pecasRestantes * area.resistencia * REGRAS_DO_ALVO.pile.fatorDaResistencia;
}

/** Marreta 20: a rachadura corre em linha a partir do que foi batido e quebra o que está nela. */
export function rodarRachadura(estado: EstadoDoJogo, batida: Alvo, eventos: EventoDoJogo[]): void {
  const { rachaduraEm, rachaduraEmMetros, meiaRachaduraEmMetros } = NIVEIS_DA_MARRETA;
  if (
    estado.ferramentas.segurado !== 'sledgehammer' ||
    nivelDe(estado, 'sledgehammer') < rachaduraEm
  )
    return;
  const { giro } = estado.jogador;
  const [paraFrenteX, paraFrenteZ] = [-Math.sin(giro), -Math.cos(giro)];
  const { capacidade, alcanceEmMetros } = pegarNumerosDe(estado);
  eventos.push({ type: 'rachaduraCorreu', x: batida.x, y: batida.y, z: batida.z, giro });
  for (const outro of estado.alvos) {
    if (!quebravel(estado, outro)) continue;
    const dx = outro.x - batida.x;
    const dz = outro.z - batida.z;
    const aoLongo = dx * paraFrenteX + dz * paraFrenteZ;
    const deLado = Math.abs(dx * paraFrenteZ - dz * paraFrenteX);
    const raio = RAIO_DO_ALVO_EM_METROS[outro.tipo];
    if (aoLongo < 0 || aoLongo > rachaduraEmMetros + raio || deLado > meiaRachaduraEmMetros + raio)
      continue;
    usarAlvo(
      estado,
      outro,
      { strength: forcaCheia(estado, outro), capacidade, alcanceEmMetros },
      eventos,
    );
  }
}

/** Gancho 20: o outro objeto grande a até alguns metros do que foi preso, ou -1. */
export function parceiroDe(estado: EstadoDoJogo, indice: number): number {
  const { parEm, parEmMetros } = NIVEIS_DO_GANCHO;
  const primeiro = estado.alvos[indice];
  if (primeiro?.tipo !== 'big' || nivelDe(estado, 'hook') < parEm) return -1;
  let melhor = -1;
  let menos: number = parEmMetros;
  for (const outro of estado.alvos) {
    if (outro === primeiro || outro.tipo !== 'big' || !quebravel(estado, outro)) continue;
    const metros = Math.hypot(outro.x - primeiro.x, outro.z - primeiro.z);
    if (metros > menos) continue;
    melhor = outro.indice;
    menos = metros;
  }
  return melhor;
}

/** O pegador 20 está sobre um monte de garrafas? */
function sobreGarrafas(estado: EstadoDoJogo): Alvo | null {
  const alvo = estado.alvos[estado.alvoDaMira];
  if (estado.ferramentas.segurado !== 'grabber' || alvo?.tipo !== 'pile') return null;
  if (nivelDe(estado, 'grabber') < NIVEIS_DO_PEGADOR.vazioEm) return null;
  if (materialDe(alvo) !== 'bottles' || !tiraDaFerramenta(estado, 'grabber', alvo)) return null;
  return alvo.pecasRestantes > 0 && areasParaLiberar(estado, alvo) === 0 ? alvo : null;
}

/** Só de mirar, sem segurar, o monte de garrafas vai saindo. Devolve o monte se tirou agora. */
export function vazioAutomatico(
  estado: EstadoDoJogo,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): Alvo | null {
  const { gesto } = estado;
  const alvo = sobreGarrafas(estado);
  if (!alvo) {
    gesto.esvaziando = 0;
    return null;
  }
  gesto.esvaziando += dtEmSegundos * NIVEIS_DO_PEGADOR.vazioPorSegundo;
  const mais = Math.floor(gesto.esvaziando);
  if (mais < 1) return null;
  gesto.esvaziando -= mais;
  const { capacidade, alcanceEmMetros } = pegarNumerosDe(estado);
  const potencia = { strength: forcaCheia(estado, alvo), capacidade, alcanceEmMetros, mais };
  const tirou = aplicarDano(estado, alvo.indice, potencia, eventos);
  if (alvo.pecasRestantes > 0) alvo.dano = 0;
  return tirou > 0 ? alvo : null;
}
