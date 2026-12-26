// O rastelo: segurar gruda as folhas nele, soltar manda todas para a mochila de uma vez.

import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { MARCOS } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { valorDaPeca } from '#regras/comercio/venda';
import { espacoDoCarrinho, guardarColetado } from '#regras/feira/carga-do-carrinho';
import { nivelDe, noNivel, varridasDoRastelo } from '#regras/ferramentas/comum/marcos-de-nivel';
import { tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { finalOcupado } from '#regras/final/final-ocupado';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { mudarDeLugar, recolherProximoDaqui } from '#regras/lixo/alvos/grade-de-alvos';
import { aplicarDano } from '#regras/lixo/alvos/tirar-pecas';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { pegarEspacoLivre, porEmMochila } from '#regras/lixo/mochila/mochila';
import { empurrarSolto } from '#regras/lodo/empurrar-soltos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** As folhas presas no rastelo. A área diz o material e o preço, como na mochila. */
export interface CargaDoRastelo {
  pecas: number[];
}

export const criarCargaDoRastelo = (): CargaDoRastelo => ({ pecas: [] });

export function quantidadeDeRastelos(estado: EstadoDoJogo): number {
  let total = 0;
  for (const quantidade of estado.cargaDoRastelo.pecas) total += quantidade ?? 0;
  return total;
}

/** Quantas folhas cabem no rastelo: cresce com o nível. */
export const limiteDoRastelo = (estado: EstadoDoJogo): number =>
  limiteDoRasteloEm(estado.ferramentas.niveis.rake ?? 1);

export function limiteDoRasteloEm(nivel: number): number {
  const { limiteDaBase, limitePorNivel } = GESTOS.rake;
  return limiteDaBase + (nivel - 1) * limitePorNivel;
}

export const espacoDoRastelo = (estado: EstadoDoJogo): number =>
  Math.max(0, limiteDoRastelo(estado) - quantidadeDeRastelos(estado));

export function porEmRastelo(estado: EstadoDoJogo, area: number, quantidade: number): void {
  const { pecas } = estado.cargaDoRastelo;
  while (pecas.length <= area) pecas.push(0);
  pecas[area] = (pecas[area] ?? 0) + quantidade;
}

const proximoDaqui: number[] = [];

/** Onde o rastelo toca o chão: um passo à frente da pessoa. */
function cabecaDe(estado: EstadoDoJogo): { x: number; z: number } {
  const { x, z, giro } = estado.jogador;
  cabeca.x = x - Math.sin(giro) * GESTOS.rake.cabecaEmMetros;
  cabeca.z = z - Math.cos(giro) * GESTOS.rake.cabecaEmMetros;
  return cabeca;
}
const cabeca = { x: 0, z: 0 };

/** Gruda no rastelo o solto que está debaixo dos dentes. */
function tirar(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  const { capacidade, alcanceEmMetros } = pegarNumerosDe(estado);
  aplicarDano(estado, alvo.indice, { strength: 0, capacidade, alcanceEmMetros }, eventos);
}

/** Nível 10: a folha anda até os dentes, girando em volta deles. */
function redemoinho(estado: EstadoDoJogo, alvo: Alvo, dt: number): void {
  const { x, z } = cabeca;
  const { puxadaEmMetrosPorSegundo, parteDoRedemoinho } = MARCOS.rake;
  const dx = x - alvo.x;
  const dz = z - alvo.z;
  const passo = (puxadaEmMetrosPorSegundo * dt) / (Math.hypot(dx, dz) || 1);
  empurrarSolto(
    estado,
    alvo,
    alvo.x + (dx - dz * parteDoRedemoinho) * passo,
    alvo.z + (dz + dx * parteDoRedemoinho) * passo,
  );
}

/** Folha solta por onde o rastelo passa também gruda; de mais longe, vem até ele. */
function varrerSolto(estado: EstadoDoJogo, dt: number, eventos: EventoDoJogo[]): void {
  const { x, z } = cabecaDe(estado);
  const nivel = nivelDe(estado, 'rake');
  const puxada = noNivel(MARCOS.rake.puxadaEmMetros, nivel);
  recolherProximoDaqui(estado.alvos, x, z, proximoDaqui);
  for (const indice of proximoDaqui) {
    if (espacoDoRastelo(estado) === 0) return;
    const alvo = estado.alvos[indice];
    if (!alvo || alvo.pecasRestantes === 0 || !varridasDoRastelo(nivel, alvo)) continue;
    const metros = Math.hypot(alvo.x - x, alvo.z - z);
    if (metros <= GESTOS.rake.varridaEmMetros) tirar(estado, alvo, eventos);
    else if (metros <= puxada) redemoinho(estado, alvo, dt);
  }
}

/** Põe uma folha de volta no chão, num solto da mesma área que já tinha sido catado. */
function quedaEm(estado: EstadoDoJogo, alvo: Alvo, virada: number): void {
  const { x, z } = cabecaDe(estado);
  const { anguloDouradoEmRadianos, derramamentoEmMetros } = GESTOS.rake;
  const angulo = virada * anguloDouradoEmRadianos;
  const raio = derramamentoEmMetros * Math.sqrt((virada % 12) / 12);
  const [deX, deZ] = [alvo.x, alvo.z];
  const paraX = x + Math.cos(angulo) * raio;
  const paraZ = z + Math.sin(angulo) * raio;
  const y = dadosDe(estado).terreno.alturaEm(paraX, paraZ);
  // Fora do chão (parede, borda), cai aos pés da pessoa.
  alvo.x = y === null ? estado.jogador.x : paraX;
  alvo.z = y === null ? estado.jogador.z : paraZ;
  alvo.y = y ?? estado.jogador.y;
  alvo.pecasRestantes = 1;
  mudarDeLugar(estado.alvos, alvo, deX, deZ);
  const area = estado.areas[alvo.area];
  if (!area) return;
  area.alvosRestantes += 1;
  area.pecasRestantes += REGRAS_DO_ALVO.loose.peso;
}

/**
 * O que não cabe na mochila cai no chão, solto. Área já dada por pronta não volta a ficar suja, e
 * sem solto catado para reaproveitar a folha não tem onde cair: nos dois casos ela fica no rastelo.
 */
function derramar(estado: EstadoDoJogo, area: number, quantidade: number): number {
  if (estado.areas[area]?.done !== false) return 0;
  let soltou = 0;
  for (const alvo of estado.alvos) {
    if (soltou === quantidade) break;
    if (alvo.tipo !== 'loose' || alvo.area !== area || alvo.pecasRestantes > 0) continue;
    quedaEm(estado, alvo, soltou);
    soltou += 1;
  }
  return soltou;
}

/** Nível 20: ao soltar com um monte na mira, ele vem inteiro, até onde a mochila aguenta. */
function tirarMonteMirado(estado: EstadoDoJogo, eventos: EventoDoJogo[]): number {
  const alvo = estado.alvos[estado.alvoDaMira];
  const area = dadosDe(estado).areas[alvo?.area ?? -1];
  if (estado.ferramentas.segurado !== 'rake' || nivelDe(estado, 'rake') < MARCOS.rake.inteiroEm)
    return 0;
  if (alvo?.tipo !== 'pile' || !area || !tiraDaFerramenta('rake', alvo)) return 0;
  if (areasParaLiberar(estado, alvo) > 0) return 0;
  const { capacidade, alcanceEmMetros } = pegarNumerosDe(estado);
  const forca = alvo.pecasRestantes * area.resistencia * REGRAS_DO_ALVO.pile.fatorDaResistencia;
  const potencia = { strength: forca, capacidade, alcanceEmMetros, direto: true };
  const tirado = aplicarDano(estado, alvo.indice, potencia, eventos);
  alvo.dano = 0;
  return tirado;
}

/** Soltou: o que cabe vai para a mochila (ou o carrinho) e o resto cai. */
export function soltarRastelo(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  if (quantidadeDeRastelos(estado) === 0) return;
  const cheio = espacoDoRastelo(estado) === 0;
  const { capacidade } = pegarNumerosDe(estado);
  let guardado = 0;
  let derramado = 0;
  let bonus = 0;
  for (const [area, quantidade] of estado.cargaDoRastelo.pecas.entries()) {
    const cabe = Math.min(
      quantidade,
      pegarEspacoLivre(estado, capacidade) + espacoDoCarrinho(estado),
    );
    if (cabe > 0)
      guardarColetado(estado, area, cabe, (ate, algum) => porEmMochila(estado, ate, algum));
    guardado += cabe;
    if (cheio) bonus += cabe * valorDaPeca(estado, area) * GESTOS.rake.bonusCheio;
    const caiu = derramar(estado, area, quantidade - cabe);
    derramado += caiu;
    estado.cargaDoRastelo.pecas[area] = quantidade - cabe - caiu;
  }
  guardado += tirarMonteMirado(estado, eventos);
  if (guardado + derramado === 0) return;
  // Rastelo cheio paga mais por folha: a diferença entra na hora.
  const dinheiro = Math.round(bonus);
  estado.dinheiro += dinheiro;
  eventos.push({ type: 'rasteloSolto', guardado, derramado, dinheiro });
  if (derramado > 0) eventos.push({ type: 'mochilaCheia' });
}

/** A cada passo: segurando com o rastelo, varre o que está solto; senão, entrega a carga. */
export function atualizarRastelo(
  estado: EstadoDoJogo,
  segurado: boolean,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  if (segurado && estado.ferramentas.segurado === 'rake' && !finalOcupado(estado))
    varrerSolto(estado, dtEmSegundos, eventos);
  else soltarRastelo(estado, eventos);
}
