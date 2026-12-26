// Consertar o que quebrou: quando dá, quanto custa e quanto demora.
import { MORADORES } from '#configuracao/moradores/moradores';
import { BRINQUEDOS } from '#configuracao/parque/brinquedos';
import { PLANTIO } from '#configuracao/parque/plantio';
import { ADUBO } from '#configuracao/parque/rega';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import { VANTAGENS } from '#configuracao/reabertura/lojas';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { temVantagem } from '#regras/reabertura/vantagens-das-lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export type EtapaDoConserto = 'dirty' | 'ready' | 'done';

/** Sem lodo nem monte no raio em volta do ponto. */
export function ehLimpoEmVolta(
  estado: EstadoDoJogo,
  x: number,
  z: number,
  raio: number,
  quantidades: (alvo: Alvo) => boolean = () => true,
): boolean {
  for (const alvo of estado.alvos) {
    if (alvo.pecasRestantes <= 0 || alvo.tipo === 'loose' || !quantidades(alvo)) continue;
    if (Math.hypot(alvo.x - x, alvo.z - z) <= raio + 0.6) return false;
  }
  const passo = raio / 2;
  for (let dx = -raio; dx <= raio; dx += passo) {
    for (let dz = -raio; dz <= raio; dz += passo) {
      if (Math.hypot(dx, dz) > raio) continue;
      if (temLodoEm(estado.lodo, x + dx, z + dz)) return false;
    }
  }
  return true;
}

/**
 * Na praça o conserto `i` é o da área `i`: lixo de uma área seguinte (o concreto travado) e mancha,
 * que só sai com a mangueira, não seguram o banco do começo.
 */
function quantidadesPara(estado: EstadoDoJogo, indice: number): (alvo: Alvo) => boolean {
  if (estado.regiao !== 'plaza') return () => true;
  return (alvo) => alvo.area <= indice && alvo.tipo !== 'dirt';
}

export function etapaDoConserto(estado: EstadoDoJogo, indice: number): EtapaDoConserto {
  const regras = dadosDe(estado).consertos[indice];
  if (!regras || estado.reabertura.consertado[indice]) return 'done';
  return ehLimpoEmVolta(
    estado,
    regras.x,
    regras.z,
    CONSERTO.raioLimpoEmMetros,
    quantidadesPara(estado, indice),
  )
    ? 'ready'
    : 'dirty';
}

/** A muda do parque custa adubo, e não dinheiro. */
export const pagaAdubo = (estado: EstadoDoJogo, indice: number): boolean =>
  estado.regiao === 'park' && dadosDe(estado).consertos[indice]?.plant === true;

export const aduboDe = (estado: EstadoDoJogo): number => estado.reabertura.adubo ?? 0;

/** Guarda adubo quando uma peça de folha ou lama é vendida no parque. */
export function ganharAdubo(estado: EstadoDoJogo, indiceDaArea: number): void {
  if (estado.regiao !== 'park') return;
  const material = dadosDe(estado).areas[indiceDaArea]?.id;
  if (!material || !(ADUBO.materials as readonly string[]).includes(material)) return;
  estado.reabertura.adubo = aduboDe(estado) + 1;
}

/** Quanto custa (em dólares ou, para as mudas do parque, em adubo) e se a pessoa tem. */
export const podePagar = (estado: EstadoDoJogo, indice: number): boolean =>
  (pagaAdubo(estado, indice) ? aduboDe(estado) : estado.dinheiro) >= consertarPreco(estado, indice);

export function consertarPreco(estado: EstadoDoJogo, indice: number): number {
  const base = dadosDe(estado).consertos[indice]?.precoEmDinheiro ?? 0;
  if (pagaAdubo(estado, indice)) return Math.ceil(base / ADUBO.dinheiroPorUnidade);
  return Math.round(
    temVantagem(estado, 'cheapRepairs') ? base * (1 - VANTAGENS.descontoDoConserto) : base,
  );
}

/** O conserto ao alcance, ou -1. */
export function consertoProximoDaqui(estado: EstadoDoJogo): number {
  const { jogador } = estado;
  return dadosDe(estado).consertos.findIndex(
    (regras, indice) =>
      !estado.reabertura.consertado[indice] &&
      Math.hypot(jogador.x - regras.x, jogador.z - regras.z) <= CONSERTO.alcanceEmMetros,
  );
}

/** Paga e conserta. Devolve false se não dá: sujo, sem dinheiro ou já feito. */
export function terminarConserto(
  estado: EstadoDoJogo,
  indice: number,
  eventos: EventoDoJogo[],
): boolean {
  if (etapaDoConserto(estado, indice) !== 'ready') return false;
  const preco = consertarPreco(estado, indice);
  if (!podePagar(estado, indice)) return false;
  if (pagaAdubo(estado, indice)) estado.reabertura.adubo = aduboDe(estado) - preco;
  else estado.dinheiro -= preco;
  estado.reabertura.consertado[indice] = true;
  const ponta = pagaAdubo(estado, indice) ? 0 : gorjetaDoMorador(estado, indice, preco);
  estado.dinheiro += ponta;
  eventos.push({ type: 'consertoPronto', indice, ponta, tipo: consertarTipo(estado, indice) });
  return true;
}

/** Quanto o E precisa ficar segurado neste conserto: plantar é mais rápido. */
export const segurarSegundosDe = (estado: EstadoDoJogo, indice: number): number =>
  dadosDe(estado).consertos[indice]?.plant === true
    ? PLANTIO.seguradaEmSegundos
    : CONSERTO.seguradaEmSegundos;

/** A pessoa está plantando agora (E segurado numa cova pronta). */
export const ehPlantio = (estado: EstadoDoJogo): boolean =>
  estado.reabertura.tipoDaSegurada === 'repair' &&
  estado.reabertura.seguradaEmSegundos > 0 &&
  dadosDe(estado).consertos[estado.reabertura.indiceDaSegurada]?.plant === true;

/** O que foi feito, para o som: consertar, montar barraca, plantar ou erguer um brinquedo. */
function consertarTipo(estado: EstadoDoJogo, indice: number): 'repair' | 'stall' | 'plant' | 'toy' {
  const regra = dadosDe(estado).consertos[indice];
  if (regra?.plant) return 'plant';
  if (regra?.idDoLugar && (BRINQUEDOS.idsDoLugar as readonly string[]).includes(regra.idDoLugar))
    return 'toy';
  return regra?.montar ? 'stall' : 'repair';
}

/** A caixinha: com algum morador por perto, parte do preço volta (só nos consertos pagos em dinheiro). */
function gorjetaDoMorador(estado: EstadoDoJogo, indice: number, preco: number): number {
  const regras = dadosDe(estado).consertos[indice];
  if (!regras) return 0;
  const vigiado = MORADORES.some((morador) => {
    const pose = poseDoMorador(estado, morador.id);
    return (
      pose !== null &&
      Math.hypot(pose.x - regras.x, pose.z - regras.z) <= CONSERTO.agradecimentoDoMoradorEmMetros
    );
  });
  return vigiado ? Math.round(preco * CONSERTO.parteDaDevolucao) : 0;
}
