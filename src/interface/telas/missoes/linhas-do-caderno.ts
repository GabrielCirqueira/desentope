// O que vai em cada aba do caderno: uma linha por coisa a fazer, com situação, preço e distância.

import { RAROS } from '#configuracao/raros/raros';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import { descreverPedido } from '#interface/pecas/texto-do-pedido';
import {
  escreverGrupos,
  type TratadoresDosGrupos,
} from '#interface/telas/missoes/grupos-do-caderno';
import { criarLinha } from '#interface/telas/missoes/uma-linha';
import type { TipoDaMissao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { regrasDoPedido } from '#regras/pedidos/andamento-do-pedido';
import { comQueFerramenta } from '#regras/pedidos/com-que-ferramenta';
import { pegarRarosDaArea } from '#regras/raros/raros';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

export type AbaDoCaderno = 'chapters' | 'repairs' | 'shops' | 'requests' | 'rares' | 'city';

const TIPOS: Partial<Record<AbaDoCaderno, readonly TipoDaMissao[]>> = {
  chapters: ['chapter'],
  repairs: ['repair'],
  shops: ['shop'],
  city: ['gate', 'plug'],
};

function escreverPedidos(corpo: HTMLElement, estado: EstadoDoJogo, aoRecusar: () => void): void {
  const { pedido, pedidosProntos } = estado.reabertura;
  const regras = regrasDoPedido(estado, pedido.regra);
  if (pedido.etapa !== 'none' && pedido.mandante && regras) {
    const nome = t(`resident.${pedido.mandante}` as ChaveDoTexto);
    const tarefa = descreverPedido(regras, comQueFerramenta(estado));
    const linha = criarLinha(corpo, {
      nome: `${nome}: ${tarefa}`,
      detalhe: t(pedido.etapa === 'offered' ? 'mission.request.go' : 'mission.request.doing'),
      lado: `$${pedido.premioEmDinheiro.toLocaleString('pt-BR')}`,
      situacao: 'pronta',
    });
    const botao = criarElemento(linha, 'caderno-marcar', 'button') as HTMLButtonElement;
    botao.type = 'button';
    botao.textContent = t('mission.request.refuse');
    botao.addEventListener('click', aoRecusar);
  } else criarElemento(corpo, 'caderno-vazio', 'p').textContent = t('mission.request.none');
  criarElemento(corpo, 'caderno-vazio', 'p').textContent = t('mission.request.count', {
    quantidade: pedidosProntos,
  });
}

/** Os raros são todos da praça: quantos já saíram de cada área. */
function escreverRaros(corpo: HTMLElement, estado: EstadoDoJogo): void {
  const achados = estado.rarosAchados as readonly string[];
  for (const indice of dadosDaRegiao('plaza', estado.versaoDoMapa).areas.keys()) {
    const raros = pegarRarosDaArea(indice);
    if (raros.length === 0) continue;
    const quantos = raros.filter((raro) => achados.includes(raro)).length;
    criarLinha(corpo, {
      nome: nomeDaArea(estado.versaoDoMapa, 'plaza', indice),
      detalhe: t('mission.rare.where'),
      lado: t('find.count', { done: quantos, total: raros.length }),
      situacao: quantos === raros.length ? 'feita' : 'pronta',
    });
  }
  criarElemento(corpo, 'caderno-vazio', 'p').textContent = t('mission.rare.count', {
    quantidade: achados.length,
    total: RAROS.length,
  });
}

export interface TratadoresDaAba extends TratadoresDosGrupos {
  aoRecusar(): void;
}

export function escreverAba(
  corpo: HTMLElement,
  estado: EstadoDoJogo,
  aba: AbaDoCaderno,
  abertas: ReadonlySet<IdDaRegiao>,
  tratadores: TratadoresDaAba,
): void {
  corpo.replaceChildren();
  const tipos = TIPOS[aba];
  if (tipos) escreverGrupos(corpo, estado, tipos, abertas, tratadores);
  if (aba === 'requests') escreverPedidos(corpo, estado, tratadores.aoRecusar);
  if (aba === 'rares') escreverRaros(corpo, estado);
}
