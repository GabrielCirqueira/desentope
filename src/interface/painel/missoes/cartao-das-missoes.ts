// O cartão fixo do alto à esquerda, em três linhas: Aqui, Capítulo e Chamado. Linha vazia some.
import { criarLinhaDaMissao } from '#interface/painel/missoes/linha-da-missao';
import { criarCartaoDoPedido } from '#interface/painel/pedidos/cartao-do-pedido';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import {
  nomeDaMissao,
  nomeDoPasso,
  textoDaSituacao,
  textoDoResto,
  textoDosUltimos,
} from '#interface/pecas/texto-da-missao';
import type { EstadoDoResto } from '#regras/lixo/areas/onde-esta-o-resto';
import type { Missao, PassoDoCapitulo } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { t } from '#textos/textos';

/** Passos à mostra: o que acabou, o da vez e o seguinte. */
const PASSOS_A_MOSTRA = 3;

/** Quase limpa, diz o quê e quanto falta em vez da porcentagem. */
function nomeDaqui(passo: PassoDoCapitulo | undefined, faltam: EstadoDoResto['faltam'] | null) {
  if (!passo) return t('mission.hereDone');
  return faltam && passo.tipo === 'clean' ? textoDoResto(faltam) : nomeDoPasso(passo);
}

/** A área em que a pessoa está e o que falta nela. */
function criarAqui(pai: HTMLElement) {
  const vaga = criarElemento(pai, 'vaga-missao aqui');
  const rotulo = criarTexto(vaga, 'missao-rotulo');
  const linha = criarLinhaDaMissao(vaga);
  return (missao: Missao | null, { resto, jogador }: EstadoDoJogo): void => {
    const { area, faltam, ultimos } = resto;
    const [ultimo] = ultimos;
    if (ultimo) {
      vaga.hidden = false;
      rotulo.set(t('mission.last.title'));
      const metros = Math.hypot(ultimo.x - jogador.x, ultimo.z - jogador.z);
      const texto = textoDosUltimos(ultimos, metros);
      linha.escrever('ultimos', 'pronta', texto, { detalhe: '', daVez: true });
      return;
    }
    vaga.hidden = missao === null;
    if (!missao) return;
    rotulo.set(t('mission.here', { nome: nomeDaArea(missao.regiao, missao.indice) }));
    const passo = missao.passos[missao.passoAtual];
    linha.escrever(
      `${missao.id}/${missao.passoAtual}`,
      passo?.situacao ?? 'feita',
      nomeDaqui(passo, missao.indice === area ? faltam : null),
      { detalhe: passo ? textoDaSituacao(passo) : '', daVez: true },
    );
  };
}

type Linha = ReturnType<typeof criarLinhaDaMissao>;

/** A área quase limpa ficou para trás: a quantos metros está o que falta nela, ou -1. */
function metrosDaVolta({ missoes, resto, regiao, jogador }: EstadoDoJogo): number {
  const { principal, aqui } = missoes;
  if (!resto.ponto || principal?.tipo !== 'chapter' || principal.regiao !== regiao) return -1;
  if (principal.indice !== resto.area || principal.id === aqui?.id) return -1;
  return Math.round(Math.hypot(resto.ponto.x - jogador.x, resto.ponto.z - jogador.z));
}

function escreverPassos(linhas: readonly Linha[], missao: Missao, repetido: number): void {
  const { passos, passoAtual } = missao;
  const primeiro = Math.max(0, Math.min(passoAtual - 1, passos.length - PASSOS_A_MOSTRA));
  for (const [lugar, linha] of linhas.entries()) {
    const indice = primeiro + lugar;
    const passo = indice === repetido ? undefined : passos[indice];
    if (passo)
      linha.escrever(`${missao.id}/${indice}`, passo.situacao, nomeDoPasso(passo), {
        detalhe: passo.prisao?.tipo === 'gate' ? '' : textoDaSituacao(passo),
        daVez: indice === passoAtual,
      });
    else linha.esconder();
  }
}

/** Sem passos (conserto, loja, portão), a primeira linha diz a situação da própria missão. */
function escreverSozinha(linhas: readonly Linha[], missao: Missao): void {
  for (const linha of linhas) linha.esconder();
  // Em outra região, a linha de baixo do título já diz o que falta: ir até lá.
  if (missao.prisao?.tipo === 'gate' && missao.tipo !== 'gate') return;
  linhas[0]?.escrever(missao.id, missao.situacao, textoDaSituacao(missao) || t('mission.ready'), {
    detalhe: '',
    daVez: true,
  });
}

function criarPrincipal(pai: HTMLElement) {
  const vaga = criarElemento(pai, 'vaga-missao principal');
  const titulo = criarTexto(vaga, 'missao-nome');
  const lugar = criarTexto(vaga, 'missao-lugar');
  const linhas = Array.from({ length: PASSOS_A_MOSTRA }, () => criarLinhaDaMissao(vaga));
  return (
    missao: Missao | null,
    aqui: Missao | null,
    { regiao, resto }: EstadoDoJogo,
    voltaEmMetros: number,
  ): void => {
    vaga.hidden = missao === null;
    if (!missao) return;
    titulo.set(nomeDaMissao(missao));
    lugar.elemento.hidden = missao.regiao === regiao;
    lugar.set(t(`region.in.${missao.regiao}`));
    // O passo da vez que já está na linha Aqui não se repete.
    const repetido = missao.id === aqui?.id ? missao.passoAtual : -1;
    if (voltaEmMetros >= 0) {
      for (const linha of linhas) linha.esconder();
      linhas[0]?.escrever(`${missao.id}/volta`, 'pronta', textoDoResto(resto.faltam, true), {
        detalhe: t('hud.meters', { meters: voltaEmMetros }),
        daVez: true,
      });
    } else if (missao.passos.length > 0) escreverPassos(linhas, missao, repetido);
    else escreverSozinha(linhas, missao);
  };
}

function criarPerto(pai: HTMLElement) {
  const vaga = criarElemento(pai, 'vaga-missao perto');
  criarElemento(vaga, 'missao-rotulo').textContent = t('mission.near');
  const linha = criarLinhaDaMissao(vaga);
  return (estado: EstadoDoJogo, comPedido: boolean): void => {
    const missao = comPedido ? null : estado.missoes.perto;
    vaga.hidden = missao === null;
    if (!missao) return;
    const { x, z } = estado.jogador;
    const metros = t('hud.meters', { meters: Math.round(Math.hypot(missao.x - x, missao.z - z)) });
    const preco = textoDaSituacao(missao);
    linha.escrever(missao.id, missao.situacao, nomeDaMissao(missao), {
      detalhe: preco ? `${preco} · ${metros}` : metros,
      daVez: true,
    });
  };
}

export function criarCartaoDasMissoes(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'cartao-missoes');
  const cabeca = criarElemento(caixa, 'missoes-titulo');
  criarElemento(cabeca, '', 'span').textContent = t('mission.title');
  criarElemento(cabeca, 'tecla no-teclado', 'span').textContent = t('key.missions');
  criarElemento(cabeca, 'tecla no-controle', 'span').textContent = t('pad.down');
  const aqui = criarAqui(caixa);
  const principal = criarPrincipal(caixa);
  const perto = criarPerto(caixa);
  const pedido = criarCartaoDoPedido(caixa);
  let mostrada: Missao | null | undefined;
  let daArea: Missao | null | undefined;
  let contados: EstadoDoResto['faltam'] | undefined;
  let volta = -1;
  return {
    reagir(evento: EventoDoJogo): void {
      pedido.reagir(evento);
    },
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      const { principal: daVez, aqui: area } = estado.missoes;
      // A lista é refeita com objetos novos: o mesmo objeto quer dizer que nada mudou.
      const { faltam } = estado.resto;
      const metros = metrosDaVolta(estado);
      if (daVez !== mostrada || area !== daArea || faltam !== contados || metros !== volta) {
        aqui(area, estado);
        principal(daVez, area, estado, metros);
      }
      volta = metros;
      mostrada = daVez;
      daArea = area;
      contados = faltam;
      // Chamado é um só: o morador ou, sem ele, o que está perto.
      perto(estado, pedido.atualizar(estado, segundos));
    },
  };
}
