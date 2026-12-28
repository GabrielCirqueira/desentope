// A pá: segurar enche, soltar joga. Do nível 15 em diante, cheia, ela arremessa direto na caçamba.

import { MELHORIAS } from '#configuracao/comercio/melhorias';
import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { NIVEIS_DA_PA } from '#configuracao/ferramentas/pa/niveis-da-pa';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { fatorDaPa } from '#regras/ferramentas/comum/gestos';
import { nivelDe, noNivel } from '#regras/ferramentas/comum/marcos-de-nivel';
import { tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { finalOcupado } from '#regras/final/final-ocupado';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { usarUmaVez } from '#regras/lixo/usar/uma-puxada';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe, type Posto } from '#regras/regioes/dados-da-regiao';

/** A caçamba para onde a pessoa olha, até onde a pá arremessa. */
export function cacambaNaMira(estado: EstadoDoJogo): Posto | null {
  const { jogador } = estado;
  const { arremessoEmMetros, arremessoEmGraus } = NIVEIS_DA_PA;
  for (const ponto of dadosDe(estado).postos) {
    if (ponto.tipo !== 'dumpster') continue;
    const dx = ponto.x - jogador.x;
    const dz = ponto.z - jogador.z;
    const metros = Math.hypot(dx, dz);
    const adiante = (dx * -Math.sin(jogador.giro) + dz * -Math.cos(jogador.giro)) / (metros || 1);
    if (metros <= arremessoEmMetros && adiante >= Math.cos((arremessoEmGraus * Math.PI) / 180))
      return ponto;
  }
  return null;
}

/** Com a pá carregada, dá para virar: a carga fica guardada até soltar (nível 15). */
export const levaCarga = (estado: EstadoDoJogo): boolean =>
  estado.ferramentas.segurado === 'shovel' &&
  estado.gesto.cargaDaPa > 0 &&
  nivelDe(estado, 'shovel') >= NIVEIS_DA_PA.arremessoEm;

/** A força que tira no mínimo a parte do monte que o nível promete. */
function menosParaMonte(estado: EstadoDoJogo, alvo: Alvo | undefined): number {
  const area = dadosDe(estado).areas[alvo?.area ?? -1];
  if (alvo?.tipo !== 'pile' || !area) return 0;
  const parte = noNivel(NIVEIS_DA_PA.parteDoMonte, nivelDe(estado, 'shovel'));
  return Math.ceil(alvo.pecas * parte) * area.resistencia * REGRAS_DO_ALVO.pile.fatorDaResistencia;
}

function jogarPa(
  estado: EstadoDoJogo,
  alvo: Alvo | undefined,
  cheio: boolean,
  eventos: EventoDoJogo[],
): void {
  const carga = estado.gesto.cargaDaPa;
  const fator = cheio ? GESTOS.shovel.fatorAutomatico : fatorDaPa(carga, nivelDe(estado, 'shovel'));
  // A pá leva sempre o mesmo tempo para encher: a Velocidade entra na força, como no machado.
  const ritmo = pegarNumerosDe(estado).puxadasPorSegundo / MELHORIAS.speed.valorDaBase;
  const qualidade = cheio ? 'auto' : fator === GESTOS.shovel.fatorBom ? 'good' : 'miss';
  const bom = qualidade === 'good';
  const antes = alvo?.pecasRestantes ?? 0;
  const arremessos = bom && nivelDe(estado, 'shovel') >= NIVEIS_DA_PA.arremessoEm;
  const cacamba = arremessos ? cacambaNaMira(estado) : null;
  const menos = bom ? menosParaMonte(estado, alvo) : 0;
  usarUmaVez(estado, alvo, eventos, {
    fator: fator * ritmo,
    menos,
    paraCacamba: cacamba !== null,
  });
  // Ferramenta errada ou área presa: a pá bate seco e não joga torrão.
  if (alvo && (!tiraDaFerramenta(estado, 'shovel', alvo) || areasParaLiberar(estado, alvo) > 0))
    return;
  const pecas = antes - (alvo?.pecasRestantes ?? 0);
  eventos.push({ type: 'paJogada', qualidade, carga, pecas, cacamba });
}

/** Segurar enche; soltar joga. Encheu e continua segurando, joga sozinha com o valor normal. */
export function atualizarPa(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  const { gesto } = estado;
  const mirado = estado.alvos[estado.alvoDaMira];
  const virado = levaCarga(estado) && mirado?.indice !== gesto.alvoDaPa;
  if (virado && segurado && !finalOcupado(estado)) return;
  const alvo = virado ? estado.alvos[gesto.alvoDaPa] : mirado;
  const pronto = segurado && alvo !== undefined && !finalOcupado(estado);
  if (pronto) {
    gesto.alvoDaPa = alvo.indice;
    gesto.cargaDaPa = Math.min(1, gesto.cargaDaPa + dt / GESTOS.shovel.cargaEmSegundos);
  }
  const cheio = gesto.cargaDaPa >= 1;
  if (pronto && !cheio) return;
  if (gesto.cargaDaPa > 0) jogarPa(estado, alvo, cheio, eventos);
  gesto.cargaDaPa = 0;
}
