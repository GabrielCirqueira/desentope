// As missões do caderno, em um grupo por região. Abre só o da região em que a pessoa está.
import { IDS_DA_REGIAO, type IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { fichaDaLoja } from '#interface/pecas/ficha-da-loja';
import { nomeDaMissao, nomeDoPasso, textoDaSituacao } from '#interface/pecas/texto-da-missao';
import { criarLinha } from '#interface/telas/missoes/uma-linha';
import { ehPendencia } from '#regras/missoes/area-da-vez';
import type { Missao, TipoDaMissao } from '#regras/missoes/estado-das-missoes';
import { limpoDaRegiao } from '#regras/missoes/ver-da-regiao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { t } from '#textos/textos';

export interface TratadoresDosGrupos {
  aoMarcar(missao: string | null): void;
  aoAbrir(regiao: IdDaRegiao): void;
}

function oQueDaPraSempre(missao: Missao): string {
  if (missao.tipo === 'chapter') {
    const passo = missao.passos[missao.passoAtual];
    return passo ? nomeDoPasso(passo) : t('mission.gain.chapter');
  }
  if (missao.tipo === 'shop') {
    const loja = dadosDaRegiao(missao.regiao).lojas[missao.indice];
    return loja ? fichaDaLoja(loja) : '';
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
  aoMarcar: TratadoresDosGrupos['aoMarcar'],
): void {
  const linha = criarLinha(corpo, {
    nome: nomeDaMissao(missao, estado.versaoDoMapa),
    detalhe: oQueDaPraSempre(missao),
    lado: ladoDaMissao(estado, missao),
    situacao: missao.situacao,
  });
  linha.classList.toggle('atual', missao.id === estado.missoes.principal?.id);
  if (missao.situacao === 'feita') return;
  const marcada = estado.missoes.marcada === missao.id;
  const botao = criarElemento(linha, 'caderno-marcar', 'button') as HTMLButtonElement;
  botao.type = 'button';
  botao.dataset.missao = missao.id;
  botao.setAttribute('aria-pressed', String(marcada));
  botao.textContent = t(marcada ? 'mission.unmark' : 'mission.mark');
  botao.addEventListener('click', () => aoMarcar(marcada ? null : missao.id));
}

/** O título do grupo, que também abre e fecha: "Praça · 63%", ou "Praça · pronta". */
function escreverTitulo(
  corpo: HTMLElement,
  regiao: IdDaRegiao,
  { limpo, pronta, aberto }: { limpo: number; pronta: boolean; aberto: boolean },
  aoAbrir: TratadoresDosGrupos['aoAbrir'],
): void {
  const botao = criarElemento(corpo, 'caderno-grupo', 'button') as HTMLButtonElement;
  botao.type = 'button';
  botao.dataset.grupo = regiao;
  botao.setAttribute('aria-expanded', String(aberto));
  botao.textContent = t(pronta ? 'mission.group.done' : 'mission.group', {
    nome: t(`region.${regiao}`),
    porcentagem: limpo,
  });
  botao.addEventListener('click', () => aoAbrir(regiao));
}

/** O que falta vem antes do que está feito, e o resto das áreas quase limpas, no fim. */
function escreverGrupo(
  corpo: HTMLElement,
  estado: EstadoDoJogo,
  missoes: readonly Missao[],
  aoMarcar: TratadoresDosGrupos['aoMarcar'],
): void {
  const daVez = estado.missoes.principal?.id;
  const peso = ({ id, situacao }: Missao): number =>
    id === daVez ? 0 : 1 + Number(situacao === 'feita');
  const pendencias = missoes.filter((missao) => ehPendencia(missao) && missao.id !== daVez);
  const outras = missoes.filter((missao) => !pendencias.includes(missao));
  for (const missao of outras.sort((a, b) => peso(a) - peso(b)))
    escreverMissao(corpo, estado, missao, aoMarcar);
  if (pendencias.length === 0) return;
  criarElemento(corpo, 'caderno-vazio', 'p').textContent = t('mission.pending');
  for (const missao of pendencias) escreverMissao(corpo, estado, missao, aoMarcar);
}

/** A região em que a pessoa está vem primeiro; as outras, uma linha cada, até ela abrir. */
export function escreverGrupos(
  corpo: HTMLElement,
  estado: EstadoDoJogo,
  tipos: readonly TipoDaMissao[],
  abertas: ReadonlySet<IdDaRegiao>,
  tratadores: TratadoresDosGrupos,
): void {
  const lista = estado.missoes.lista.filter(({ tipo }) => tipos.includes(tipo));
  const regioes = IDS_DA_REGIAO.filter((id) => lista.some(({ regiao }) => regiao === id));
  const longe = (id: IdDaRegiao): number => Number(id !== estado.regiao);
  for (const id of regioes.sort((a, b) => longe(a) - longe(b))) {
    const missoes = lista.filter(({ regiao }) => regiao === id);
    const pronta = missoes.every(({ situacao }) => situacao === 'feita');
    const aberto = abertas.has(id);
    const limpo = limpoDaRegiao(estado, id);
    escreverTitulo(corpo, id, { limpo, pronta, aberto }, tratadores.aoAbrir);
    if (aberto) escreverGrupo(corpo, estado, missoes, tratadores.aoMarcar);
  }
}
