// O cartão fixo do alto à esquerda, em três partes: Aqui, Capítulo e Chamado. Parte vazia some.
import { criarCapituloDoCartao, nomeDaqui } from '#interface/painel/missoes/capitulo-do-cartao';
import { criarLinhaDaMissao } from '#interface/painel/missoes/linha-da-missao';
import { criarCartaoDoPedido } from '#interface/painel/pedidos/cartao-do-pedido';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import { nomeDaMissao, textoDaSituacao, textoDosUltimos } from '#interface/pecas/texto-da-missao';
import type { EstadoDoResto } from '#regras/lixo/areas/onde-esta-o-resto';
import type { Missao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { t } from '#textos/textos';

/** Ao todo, com o Aqui, o capítulo e o chamado. A lista inteira fica no caderno. */
const OBJETIVOS_A_MOSTRA = 4;

/** A área em que a pessoa está e o que falta nela. */
function criarAqui(pai: HTMLElement) {
  const vaga = criarElemento(pai, 'vaga-missao aqui');
  const rotulo = criarTexto(vaga, 'missao-rotulo');
  const linha = criarLinhaDaMissao(vaga);
  /** Devolve se a linha está à mostra: na área do próprio capítulo, quem fala é ele. */
  return (
    missao: Missao | null,
    { resto, jogador, missoes, versaoDoMapa }: EstadoDoJogo,
  ): boolean => {
    const { area, faltam, ultimos } = resto;
    const [ultimo] = ultimos;
    if (ultimo) {
      vaga.hidden = false;
      rotulo.set(t('mission.last.title'));
      const metros = Math.hypot(ultimo.x - jogador.x, ultimo.z - jogador.z);
      const texto = textoDosUltimos(ultimos, metros);
      linha.escrever('ultimos', 'pronta', texto, { detalhe: '', daVez: true });
      return true;
    }
    vaga.hidden = missao === null || missao.id === missoes.principal?.id;
    if (!missao || vaga.hidden) return false;
    rotulo.set(t('mission.here', { nome: nomeDaArea(versaoDoMapa, missao.regiao, missao.indice) }));
    const passo = missao.passos[missao.passoAtual];
    linha.escrever(
      `${missao.id}/${missao.passoAtual}`,
      passo?.situacao ?? 'feita',
      nomeDaqui(passo, missao.indice === area ? faltam : null),
      { detalhe: passo ? textoDaSituacao(passo) : '', daVez: true },
    );
    return true;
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
    const { jogador, versaoDoMapa } = estado;
    const { x, z } = jogador;
    const metros = t('hud.meters', { meters: Math.round(Math.hypot(missao.x - x, missao.z - z)) });
    const preco = textoDaSituacao(missao);
    linha.escrever(missao.id, missao.situacao, nomeDaMissao(missao, versaoDoMapa), {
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
  const capitulo = criarCapituloDoCartao(caixa);
  const perto = criarPerto(caixa);
  const pedido = criarCartaoDoPedido(caixa);
  let daArea: Missao | null | undefined;
  let contados: EstadoDoResto['faltam'] | undefined;
  let daVez: Missao | null | undefined;
  let comAqui = false;
  return {
    reagir(evento: EventoDoJogo): void {
      pedido.reagir(evento);
    },
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      const { missoes, resto } = estado;
      // Chamado é um só: o morador ou, sem ele, o que está perto.
      const comPedido = pedido.atualizar(estado, segundos);
      // A lista é refeita com objetos novos: o mesmo objeto quer dizer que nada mudou.
      if (
        missoes.principal !== daVez ||
        missoes.aqui !== daArea ||
        resto.faltam !== contados ||
        resto.ultimos.length > 0
      )
        comAqui = aqui(missoes.aqui, estado);
      daVez = missoes.principal;
      daArea = missoes.aqui;
      contados = resto.faltam;
      const outros = Number(comAqui) + Number(comPedido || missoes.perto !== null);
      capitulo.atualizar(estado, segundos, OBJETIVOS_A_MOSTRA - outros);
      perto(estado, comPedido);
    },
  };
}
