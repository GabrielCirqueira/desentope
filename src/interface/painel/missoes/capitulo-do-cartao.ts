// A parte do capítulo no cartão: o título e os próximos passos dele, ou o caminho de volta.
import { PAINEL } from '#configuracao/painel/painel';
import { criarLinhaDaMissao } from '#interface/painel/missoes/linha-da-missao';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import {
  nomeDaMissao,
  nomeDoPasso,
  textoDaSituacao,
  textoDoResto,
} from '#interface/pecas/texto-da-missao';
import type { EstadoDoResto } from '#regras/lixo/areas/onde-esta-o-resto';
import type { Missao, PassoDoCapitulo } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

const PASSOS_A_MOSTRA = 3;

type Linha = ReturnType<typeof criarLinhaDaMissao>;

/** Quase limpa, diz o quê e quanto falta em vez da porcentagem. */
export function nomeDaqui(
  passo: PassoDoCapitulo | undefined,
  faltam: EstadoDoResto['faltam'] | null,
) {
  if (!passo) return t('mission.hereDone');
  return faltam && passo.tipo === 'clean' ? textoDoResto(faltam) : nomeDoPasso(passo);
}

/** A área quase limpa ficou para trás: a quantos metros está o que falta nela, ou -1. */
function metrosDaVolta({ missoes, resto, regiao, jogador }: EstadoDoJogo): number {
  const { principal, aqui } = missoes;
  if (!resto.ponto || principal?.tipo !== 'chapter' || principal.regiao !== regiao) return -1;
  if (principal.indice !== resto.area || principal.id === aqui?.id) return -1;
  return Math.round(Math.hypot(resto.ponto.x - jogador.x, resto.ponto.z - jogador.z));
}

/** O que acabou de ficar pronto, riscado, o da vez e os outros que faltam. */
function passosAMostra({ passos, passoAtual }: Missao, riscado: number, cabem: number): number[] {
  const mostra = riscado >= 0 ? [riscado, passoAtual] : [passoAtual];
  for (const [indice, { situacao }] of passos.entries())
    if (situacao !== 'feita' && !mostra.includes(indice)) mostra.push(indice);
  return mostra.filter((indice) => indice >= 0).slice(0, cabem);
}

/** O caminho de volta ou, sem passos (conserto, loja, portão), a situação da própria missão. */
function escreverLinhaSo(
  linhas: readonly Linha[],
  missao: Missao,
  { resto: { faltam } }: EstadoDoJogo,
  volta: number,
): void {
  // A primeira muda a cada metro andado: escondida e mostrada de novo, ela piscaria.
  const [linha, ...outras] = linhas;
  for (const outra of outras) outra.esconder();
  if (volta >= 0) {
    const detalhe = t('hud.meters', { meters: volta });
    linha?.escrever(`${missao.id}/volta`, 'pronta', textoDoResto(faltam, true), {
      detalhe,
      daVez: true,
    });
    return;
  }
  // Em outra região, a linha de baixo do título já diz o que falta: ir até lá.
  if (missao.prisao?.tipo === 'gate' && missao.tipo !== 'gate') {
    linha?.esconder();
    return;
  }
  linha?.escrever(missao.id, missao.situacao, textoDaSituacao(missao) || t('mission.ready'), {
    detalhe: '',
    daVez: true,
  });
}

function escreverPasso(
  linha: Linha | undefined,
  missao: Missao,
  indice: number,
  estado: EstadoDoJogo,
) {
  const passo = missao.passos[indice];
  if (!passo) return;
  const { resto, regiao } = estado;
  const daVez = indice === missao.passoAtual;
  const daqui = missao.regiao === regiao && missao.indice === resto.area;
  const nome = daVez ? nomeDaqui(passo, daqui ? resto.faltam : null) : nomeDoPasso(passo);
  linha?.escrever(`${missao.id}/${indice}`, passo.situacao, nome, {
    detalhe: passo.prisao?.tipo === 'gate' ? '' : textoDaSituacao(passo),
    daVez,
  });
}

function escreverPassos(
  linhas: readonly Linha[],
  missao: Missao,
  estado: EstadoDoJogo,
  passos: readonly number[],
): void {
  for (const [i, linha] of linhas.entries()) {
    const indice = passos[i];
    if (indice === undefined) linha.esconder();
    else escreverPasso(linha, missao, indice, estado);
  }
}

export function criarCapituloDoCartao(pai: HTMLElement) {
  const vaga = criarElemento(pai, 'vaga-missao principal');
  const titulo = criarTexto(vaga, 'missao-nome');
  const lugar = criarTexto(vaga, 'missao-lugar');
  const linhas = Array.from({ length: PASSOS_A_MOSTRA }, () => criarLinhaDaMissao(vaga));
  let mostrada: Missao | null | undefined;
  let contados: EstadoDoResto['faltam'] | undefined;
  let outros = '';
  /** O passo que acabou e por quanto tempo ele ainda aparece riscado. */
  let riscado = -1;
  let riscadoEmSegundos = 0;

  function escrever(estado: EstadoDoJogo, volta: number, cabem: number): void {
    const { principal: missao } = estado.missoes;
    vaga.hidden = missao === null;
    if (!missao) return;
    titulo.set(nomeDaMissao(missao, estado.versaoDoMapa));
    lugar.set(missao.regiao === estado.regiao ? '' : t(`region.in.${missao.regiao}`));
    if (volta >= 0 || missao.passos.length === 0) escreverLinhaSo(linhas, missao, estado, volta);
    else escreverPassos(linhas, missao, estado, passosAMostra(missao, riscado, cabem));
  }

  return {
    /** `sobram`: quantos objetivos cabem no cartão além dos que as outras partes mostram. */
    atualizar(estado: EstadoDoJogo, segundos: number, sobram: number): void {
      const { principal: missao } = estado.missoes;
      if (missao && mostrada?.id === missao.id && missao.passoAtual > mostrada.passoAtual) {
        riscado = mostrada.passoAtual;
        riscadoEmSegundos = PAINEL.riscadoEmSegundos;
      }
      riscadoEmSegundos -= segundos;
      if (riscadoEmSegundos <= 0 || mostrada?.id !== missao?.id) riscado = -1;
      const cabem = Math.min(PASSOS_A_MOSTRA, sobram);
      const volta = metrosDaVolta(estado);
      const { faltam } = estado.resto;
      const agora = `${riscado}/${cabem}/${volta}`;
      if (missao === mostrada && faltam === contados && agora === outros) return;
      mostrada = missao;
      contados = faltam;
      outros = agora;
      escrever(estado, volta, cabem);
    },
  };
}
