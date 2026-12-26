// O tranco do gancho no objeto grande: segurar estica a corda, soltar puxa.

import { TRANCO } from '#configuracao/ferramentas/gancho/tranco';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { usarUmaVez } from '#regras/lixo/usar/uma-puxada';
import { progressoDoGrande, totalDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

type Qualidade = 'good' | 'miss' | 'auto';

/** Que tranco sai soltando com esta esticada. */
export function qualidadeDoTranco(carga: number): Qualidade {
  if (carga >= 1) return 'auto';
  return carga >= TRANCO.bomDe && carga <= TRANCO.bomPara ? 'good' : 'miss';
}

function fatorDoTranco(carga: number): number {
  const qualidade = qualidadeDoTranco(carga);
  if (qualidade === 'auto') return TRANCO.fatorAutomatico;
  if (qualidade === 'good') return TRANCO.fatorBom;
  // Soltar cedo rende pelo que esticou: clicar depressa não vira atalho.
  return TRANCO.fatorDoErro * Math.min(1, carga / TRANCO.bomDe);
}

/** Quantas vezes este objeto já cedeu. */
const vezesQueCedeu = (estado: EstadoDoJogo, alvo: Alvo): number =>
  TRANCO.cedeEm.filter((parte) => progressoDoGrande(dadosDe(estado), alvo) >= parte).length;

function comecarArrasto(estado: EstadoDoJogo, alvo: Alvo) {
  alvo.arrasto ??= {
    x: 0,
    z: 0,
    metaX: 0,
    metaZ: 0,
    inclinado: progressoDoGrande(dadosDe(estado), alvo),
    forca: 0,
  };
  return alvo.arrasto;
}

/** O objeto escorrega um pouco na direção da pessoa. */
function ceder(estado: EstadoDoJogo, alvo: Alvo, etapa: number, eventos: EventoDoJogo[]): void {
  const arrasto = comecarArrasto(estado, alvo);
  const dx = estado.jogador.x - alvo.x - arrasto.metaX;
  const dz = estado.jogador.z - alvo.z - arrasto.metaZ;
  const distancia = Math.hypot(dx, dz) || 1;
  const livre = Math.max(0, distancia - TRANCO.folgaDaPessoaEmMetros);
  const metros = Math.min(livre, TRANCO.arrastoEmMetros[etapa - 1] ?? 0);
  arrasto.metaX += (dx / distancia) * metros;
  arrasto.metaZ += (dz / distancia) * metros;
  eventos.push({ type: 'grandeCedeu', alvo: alvo.indice, etapa });
}

function escorregar(estado: EstadoDoJogo, alvo: Alvo, dt: number): void {
  const arrasto = comecarArrasto(estado, alvo);
  const parte = 1 - Math.exp(-dt / TRANCO.escorregadaEmSegundos);
  arrasto.x += (arrasto.metaX - arrasto.x) * parte;
  arrasto.z += (arrasto.metaZ - arrasto.z) * parte;
  arrasto.inclinado += (progressoDoGrande(dadosDe(estado), alvo) - arrasto.inclinado) * parte;
  arrasto.forca = estado.hook.carga;
}

/** Puxa um objeto; `junto`: o segundo, do nível 20, quando o primeiro já saiu. */
function puxar(
  estado: EstadoDoJogo,
  alvo: Alvo,
  fator: number,
  junto: boolean,
  eventos: EventoDoJogo[],
): void {
  const total = totalDoGrande(dadosDe(estado), alvo);
  const ritmo = pegarNumerosDe(estado).puxadasPorSegundo * TRANCO.segundosDePuxada;
  const antes = vezesQueCedeu(estado, alvo);
  const menos = junto ? total : (total / TRANCO.trancosMaximos) * fator;
  usarUmaVez(estado, alvo, eventos, { fator: fator * ritmo, menos, semRaro: junto });
  if (alvo.pecasRestantes === 0) return;
  const agora = vezesQueCedeu(estado, alvo);
  if (agora > antes) ceder(estado, alvo, agora, eventos);
}

function darTranco(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  const { hook: gancho } = estado;
  const { carga } = gancho;
  gancho.carga = 0;
  if (carga < TRANCO.cargaMinima) return;
  const fator = fatorDoTranco(carga);
  eventos.push({
    type: 'trancoDado',
    alvo: alvo.indice,
    qualidade: qualidadeDoTranco(carga),
    carga,
  });
  puxar(estado, alvo, fator, false, eventos);
  const parceiro = estado.alvos[gancho.parceiro];
  if (!parceiro || parceiro.pecasRestantes === 0) return;
  puxar(estado, parceiro, fator, alvo.pecasRestantes === 0, eventos);
}

/** Um passo do gancho preso num objeto grande. Falso se ele não está preso em um. */
export function atualizarTranco(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): boolean {
  const { hook: gancho } = estado;
  const alvo = estado.alvos[gancho.alvo];
  if (gancho.etapa !== 'stuck' || alvo?.tipo !== 'big' || alvo.pecasRestantes === 0) {
    gancho.carga = 0;
    if (alvo?.arrasto) alvo.arrasto.forca = 0;
    return false;
  }
  escorregar(estado, alvo, dt);
  if (segurado) gancho.carga = Math.min(1, gancho.carga + dt / TRANCO.esticadaEmSegundos);
  if (segurado && gancho.carga < 1) return true;
  darTranco(estado, alvo, eventos);
  return true;
}
