// Pula a partida para um ponto qualquer, pelas próprias regras. Só o modo de desenvolvimento
// importa este arquivo (aplicacao/desenvolvimento), então ele não entra na versão final.
import { type IdDaMelhoria, MELHORIAS } from '#configuracao/comercio/melhorias';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { terminarAlvo } from '#regras/lixo/alvos/terminar-alvo';
import { pagarInteiro } from '#regras/lixo/alvos/tirar-pecas';
import { apagarParte, limparZona } from '#regras/lodo/limpar-de-uma-vez';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface Pulo {
  /** Quanto da praça já está limpo, de 0 a 100. */
  limpoEmPorcentagem?: number | undefined;
  /** Quantas áreas já prontas. */
  areas?: number | undefined;
  dinheiro?: number | undefined;
  niveis?: Partial<Record<IdDaMelhoria, number>>;
}

function limparAlvo(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  if (alvo.pecasRestantes === 0) return;
  pagarInteiro(estado, alvo, eventos);
  terminarAlvo(estado, alvo, eventos);
}

/** Uma parte da área: os primeiros alvos e o mesmo tanto do lodo. */
function limparArea(
  estado: EstadoDoJogo,
  area: number,
  parte: number,
  eventos: EventoDoJogo[],
): void {
  const alvos = estado.alvos.filter((alvo) => alvo.area === area);
  // O ralo é o primeiro da lista e o último a sair.
  const ordenado = [...alvos.slice(1), ...alvos.slice(0, 1)];
  const quantidade = Math.floor(ordenado.length * parte);
  for (const alvo of ordenado.slice(0, quantidade)) limparAlvo(estado, alvo, eventos);
  if (parte >= 1) limparZona(estado.lodo, area);
  else apagarParte(estado.lodo, area, parte);
}

export function pularPara(estado: EstadoDoJogo, pulo: Pulo): void {
  const eventos: EventoDoJogo[] = [];
  estado.dinheiro = pulo.dinheiro ?? estado.dinheiro;
  for (const [id, nivel] of Object.entries(pulo.niveis ?? {})) {
    const maximo = MELHORIAS[id as IdDaMelhoria].nivelMaximo; // o atalho de teste pode ir ao máximo de tudo
    estado.niveis[id as IdDaMelhoria] = Math.max(0, Math.min(maximo, nivel));
  }
  const dinheiro = estado.dinheiro;
  const porcentagem = Math.max(0, Math.min(100, pulo.limpoEmPorcentagem ?? 0));
  const quantidade = dadosDe(estado).areas.length;
  const areas = pulo.areas ?? (porcentagem / 100) * quantidade;
  for (let area = 0; area < quantidade; area++) {
    const parte = Math.max(0, Math.min(1, areas - area));
    if (parte > 0) limparArea(estado, area, parte, eventos);
  }
  // O resto da praça (calçada e centro) é a zona depois das áreas.
  apagarParte(estado.lodo, quantidade, porcentagem / 100);
  // O pulo não dá dinheiro: só o que foi pedido.
  estado.dinheiro = dinheiro;
}
