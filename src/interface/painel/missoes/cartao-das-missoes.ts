// O cartão fixo do alto à esquerda: a missão principal, a mais perto e o pedido. Vaga vazia some.
import { criarLinhaDaMissao } from '#interface/painel/missoes/linha-da-missao';
import { criarCartaoDoPedido } from '#interface/painel/pedidos/cartao-do-pedido';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { nomeDaMissao, nomeDoPasso, textoDaSituacao } from '#interface/pecas/texto-da-missao';
import type { Missao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { t } from '#textos/textos';

/** Passos à mostra: o que acabou, o da vez e o seguinte. */
const PASSOS_A_MOSTRA = 3;

function criarPrincipal(pai: HTMLElement) {
  const vaga = criarElemento(pai, 'vaga-missao principal');
  const titulo = criarTexto(vaga, 'missao-nome');
  const linhas = Array.from({ length: PASSOS_A_MOSTRA }, () => criarLinhaDaMissao(vaga));
  return (missao: Missao | null): void => {
    vaga.hidden = missao === null;
    if (!missao) return;
    titulo.set(nomeDaMissao(missao));
    const { passos, passoAtual } = missao;
    const primeiro = Math.max(0, Math.min(passoAtual - 1, passos.length - PASSOS_A_MOSTRA));
    for (const [lugar, linha] of linhas.entries()) {
      const passo = passos[primeiro + lugar];
      // Sem passos (conserto, loja, portão), a primeira linha diz a situação da própria missão.
      const sozinha = passos.length === 0 && lugar === 0;
      if (passo)
        linha.escrever(`${missao.id}/${primeiro + lugar}`, passo.situacao, nomeDoPasso(passo), {
          detalhe: textoDaSituacao(passo),
          daVez: primeiro + lugar === passoAtual,
        });
      else if (sozinha)
        linha.escrever(missao.id, missao.situacao, textoDaSituacao(missao) || t('mission.ready'), {
          detalhe: '',
          daVez: true,
        });
      else linha.esconder();
    }
  };
}

function criarPerto(pai: HTMLElement) {
  const vaga = criarElemento(pai, 'vaga-missao perto');
  criarElemento(vaga, 'missao-rotulo').textContent = t('mission.near');
  const linha = criarLinhaDaMissao(vaga);
  return (estado: EstadoDoJogo): void => {
    const missao = estado.missoes.perto;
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
  const principal = criarPrincipal(caixa);
  const perto = criarPerto(caixa);
  const pedido = criarCartaoDoPedido(caixa);
  let mostrada: Missao | null | undefined;
  return {
    reagir(evento: EventoDoJogo): void {
      pedido.reagir(evento);
    },
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      const daVez = estado.missoes.principal;
      // A lista é refeita com objetos novos: o mesmo objeto quer dizer que nada mudou.
      if (daVez !== mostrada) principal(daVez);
      mostrada = daVez;
      perto(estado);
      pedido.atualizar(estado, segundos);
    },
  };
}
