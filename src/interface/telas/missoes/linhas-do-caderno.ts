// O que vai em cada aba do caderno: uma linha por coisa a fazer, com situação, preço e distância.
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import { PEDIDOS } from '#configuracao/pedidos/pedidos';
import { RAROS } from '#configuracao/raros/raros';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { iconeDaSituacao } from '#interface/pecas/icone-da-situacao';
import { nomeDaMissao, nomeDoPasso, textoDaSituacao } from '#interface/pecas/texto-da-missao';
import { descreverPedido } from '#interface/pecas/texto-do-pedido';
import { ehPendencia } from '#regras/missoes/area-da-vez';
import type { Missao, SituacaoDaMissao, TipoDaMissao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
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

interface TextosDaLinha {
  nome: string;
  /** O que dá para sempre, ou o que falta. */
  detalhe: string;
  lado: string;
  situacao: SituacaoDaMissao;
}

function criarLinha(corpo: HTMLElement, textos: TextosDaLinha): HTMLElement {
  const linha = criarElemento(corpo, 'caderno-linha');
  linha.dataset.situacao = textos.situacao;
  criarElemento(linha, 'missao-icone', 'span').innerHTML = iconeDaSituacao(textos.situacao);
  const meio = criarElemento(linha, 'caderno-meio');
  criarElemento(meio, 'caderno-nome').textContent = textos.nome;
  criarElemento(meio, 'caderno-detalhe').textContent = textos.detalhe;
  criarElemento(linha, 'caderno-lado').textContent = textos.lado;
  return linha;
}

function oQueDaPraSempre(missao: Missao): string {
  if (missao.tipo === 'chapter') {
    const passo = missao.passos[missao.passoAtual];
    return passo ? nomeDoPasso(passo) : t('mission.gain.chapter');
  }
  if (missao.tipo === 'shop') {
    const vantagem = dadosDaRegiao(missao.regiao).lojas[missao.indice]?.vantagem;
    return vantagem ? t(`perk.${vantagem}` as ChaveDoTexto) : '';
  }
  return t(`mission.gain.${missao.tipo}`);
}

function ladoDaMissao(estado: EstadoDoJogo, missao: Missao): string {
  if (missao.situacao === 'feita') return t('mission.done');
  const { x, z } = estado.jogador;
  const onde =
    missao.regiao === estado.regiao
      ? t('hud.meters', { meters: Math.round(Math.hypot(missao.x - x, missao.z - z)) })
      : t(`region.${missao.regiao}`);
  const situacao = textoDaSituacao(missao);
  // Presa pelo portão: o texto já diz a região.
  if (missao.prisao?.tipo === 'gate') return situacao;
  return situacao ? `${situacao} · ${onde}` : onde;
}

function escreverMissao(
  corpo: HTMLElement,
  estado: EstadoDoJogo,
  missao: Missao,
  aoMarcar: (id: string | null) => void,
): void {
  const linha = criarLinha(corpo, {
    nome: nomeDaMissao(missao),
    detalhe: oQueDaPraSempre(missao),
    lado: ladoDaMissao(estado, missao),
    situacao: missao.situacao,
  });
  if (missao.situacao === 'feita') return;
  const marcada = estado.missoes.marcada === missao.id;
  const botao = criarElemento(linha, 'caderno-marcar', 'button') as HTMLButtonElement;
  botao.type = 'button';
  botao.dataset.missao = missao.id;
  botao.setAttribute('aria-pressed', String(marcada));
  botao.textContent = t(marcada ? 'mission.unmark' : 'mission.mark');
  botao.addEventListener('click', () => aoMarcar(marcada ? null : missao.id));
}

function escreverMissoes(
  corpo: HTMLElement,
  estado: EstadoDoJogo,
  tipos: readonly TipoDaMissao[],
  aoMarcar: (id: string | null) => void,
): void {
  // Primeiro o que é daqui; dentro disso, o que falta antes do que já está feito.
  const peso = (missao: Missao): number =>
    Number(missao.regiao !== estado.regiao) * 2 + Number(missao.situacao === 'feita');
  const missoes = estado.missoes.lista
    .filter(({ tipo }) => tipos.includes(tipo))
    .sort((a, b) => peso(a) - peso(b));
  const pendencias = missoes.filter(ehPendencia);
  for (const missao of missoes)
    if (!pendencias.includes(missao)) escreverMissao(corpo, estado, missao, aoMarcar);
  if (pendencias.length === 0) return;
  criarElemento(corpo, 'caderno-vazio', 'p').textContent = t('mission.pending');
  for (const missao of pendencias) escreverMissao(corpo, estado, missao, aoMarcar);
}

function escreverPedidos(corpo: HTMLElement, estado: EstadoDoJogo, aoRecusar: () => void): void {
  const { pedido, pedidosProntos } = estado.reabertura;
  const regras = PEDIDOS[pedido.regra];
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
  for (const [indice, { id }] of dadosDaRegiao('plaza').areas.entries()) {
    const raros = pegarRarosDaArea(indice);
    if (raros.length === 0) continue;
    const quantos = raros.filter((raro) => achados.includes(raro)).length;
    criarLinha(corpo, {
      nome: t(`layer.${id as IdDoMaterial}`),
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

export function escreverAba(
  corpo: HTMLElement,
  estado: EstadoDoJogo,
  aba: AbaDoCaderno,
  aoMarcar: (id: string | null) => void,
  aoRecusar: () => void,
): void {
  corpo.replaceChildren();
  const tipos = TIPOS[aba];
  if (tipos) escreverMissoes(corpo, estado, tipos, aoMarcar);
  if (aba === 'requests') escreverPedidos(corpo, estado, aoRecusar);
  if (aba === 'rares') escreverRaros(corpo, estado);
}
