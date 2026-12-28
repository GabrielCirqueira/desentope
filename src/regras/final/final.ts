// O final: o tampão do bueiro, a água escoando e a cidade limpa.
import { DESENHO_DO_FINAL, FINAL } from '#configuracao/final/cena-final';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { IDS_DA_REGIAO } from '#configuracao/regioes/regioes';
import { acabarCenaDaRegiao, atualizarCenaDaRegiao } from '#regras/final/cena-da-regiao';
import { limparPorFora, limparZona } from '#regras/lodo/limpar-de-uma-vez';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { areasProntas } from '#regras/regioes/portoes';

/** Em que ponto do final a partida está. Parte do estado do jogo. */
export interface ParteDoFinal {
  terminado: boolean;
  finale: Final;
  /** Há quanto tempo passa a cena de fim da Feira ou do Parque; `null` sem cena. Não é salvo. */
  cenaDaRegiaoEmSegundos: number | null;
  /** O final foi o "Cidade 100%": tudo consertado nas três regiões. */
  cidadePerfeita: boolean;
}

/** Partida nova: nenhum final nem cena. */
export const semFinal = () => ({
  finale: { etapa: 'none', segundos: 0 } as Final,
  cenaDaRegiaoEmSegundos: null,
});

export type EtapaDoFinal = 'none' | 'plug' | 'draining' | 'done';

export interface Final {
  etapa: EtapaDoFinal;
  /** No tampão, o quanto já foi puxado; escoando, há quanto tempo. */
  segundos: number;
}

/** A última camada saiu. Só a partida completa tem a cena. */
export function comecarFinal(estado: EstadoDoJogo): void {
  if (estado.quantidadeDeAreas === MATERIAIS.length) estado.finale = { etapa: 'plug', segundos: 0 };
  else estado.finale = { etapa: 'done', segundos: 0 };
}

/** A água leva a lama que ficou na calçada e no meio, aos poucos, até a cena acabar. */
function levarLama({ lodo }: EstadoDoJogo, antes: number, agora: number): void {
  const cada = FINAL.levarLamaACadaEmSegundos;
  if (Math.floor(antes / cada) === Math.floor(agora / cada)) return;
  const { x, z } = DESENHO_DO_FINAL.center;
  const falta = Math.max(0, 1 - agora / FINAL.raloEmSegundos);
  limparPorFora(lodo, x, z, FINAL.lamaAteEmMetros * falta);
}

function terminar(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  for (let zona = 0; zona < estado.lodo.restante.length; zona++) limparZona(estado.lodo, zona);
  // O bueiro da praça é o primeiro final, não o último: o jogo só encerra com as três regiões limpas.
  estado.finale = { etapa: 'done', segundos: 0 };
  eventos.push({ type: 'finalAcabou' });
  // Se o bueiro foi o que faltava (as outras regiões já limpas), a cidade fecha aqui.
  assentarCidade(estado, eventos);
}

/** Cada região com todas as áreas prontas (a da praça conta pelo bueiro aberto). */
function regioesLimpas(estado: EstadoDoJogo): boolean {
  if (estado.finale.etapa !== 'done') return false;
  return IDS_DA_REGIAO.every((id) => areasProntas(estado, id) >= dadosDaRegiao(id).areas.length);
}

/** Tudo consertado, aberto e plantado em todas as regiões: o "Cidade 100%". */
function cidadePerfeita(estado: EstadoDoJogo): boolean {
  return IDS_DA_REGIAO.every((id) => {
    const reabertura =
      id === estado.regiao ? estado.reabertura : estado.lugaresDaRegiao[id]?.reabertura;
    const { consertos, lojas } = dadosDaRegiao(id);
    // As listas têm buracos: percorre o mapa, e não elas.
    return (
      reabertura !== undefined &&
      consertos.every((_, indice) => reabertura.consertado[indice] === true) &&
      lojas.every((_, indice) => reabertura.shopOpen[indice] === true)
    );
  });
}

/** As três limpas encerram o jogo uma vez; a Cidade 100% pode vir na hora ou depois. */
export function assentarCidade(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  if (estado.terminado) {
    // Quem consertou o resto passeando ganha a cidade perfeita ali mesmo.
    if (estado.cidadePerfeita || !cidadePerfeita(estado)) return;
    estado.cidadePerfeita = true;
    eventos.push(
      { type: 'cidadeLimpa', perfeito: true },
      { type: 'festaDaCidade', perfeito: true },
    );
    return;
  }
  if (!regioesLimpas(estado)) return;
  estado.terminado = true;
  estado.cidadePerfeita = cidadePerfeita(estado);
  eventos.push({ type: 'cidadeLimpa', perfeito: estado.cidadePerfeita });
}
/** O tampão fica no bueiro do meio; só se solta de perto dele. */
export function ehTampaoPerto({ jogador }: EstadoDoJogo): boolean {
  const { x, z } = DESENHO_DO_FINAL.center;
  return Math.hypot(jogador.x - x, jogador.z - z) <= FINAL.alcanceDoTampaoEmMetros;
}

export function atualizarFinal(
  estado: EstadoDoJogo,
  segurado: boolean,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  atualizarCenaDaRegiao(estado, dtEmSegundos, eventos);
  const { finale: final } = estado;
  if (final.etapa === 'plug') {
    const mudanca = segurado ? dtEmSegundos : -dtEmSegundos * FINAL.taxaDaSoltura;
    final.segundos = Math.max(0, final.segundos + mudanca);
    if (final.segundos < FINAL.seguradaEmSegundos) return;
    estado.finale = { etapa: 'draining', segundos: 0 };
    eventos.push({ type: 'tampaoPuxado' });
  } else if (final.etapa === 'draining') {
    levarLama(estado, final.segundos, final.segundos + dtEmSegundos);
    final.segundos += dtEmSegundos;
    if (final.segundos >= FINAL.raloEmSegundos) terminar(estado, eventos);
  }
}

/** Há uma cena passando (a do bueiro ou a de uma região): dá para pular desde o começo. */
export function podePularFinal(estado: EstadoDoJogo): boolean {
  return estado.finale.etapa === 'draining' || estado.cenaDaRegiaoEmSegundos !== null;
}

export function pularFinal(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  if (estado.cenaDaRegiaoEmSegundos !== null) acabarCenaDaRegiao(estado, eventos);
  else if (podePularFinal(estado)) terminar(estado, eventos);
}
