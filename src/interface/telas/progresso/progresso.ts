// Uma tela só, com três abas (art/design/telas/Progresso.html).
import type { CodigoDaConquista } from '#configuracao/conquistas/conquistas';
import { RAROS } from '#configuracao/raros/raros';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { formatarQuantidade, formatarTempo } from '#interface/pecas/formatar';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import { pegarAreaEmPorcentagem, pegarPecasDoTotal } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import {
  pegarLimpoEmPorcentagem,
  pegarPecasDaPartida,
  pegarSujeiraRestante,
} from '#regras/partida/progresso';
import { pegarRarosDaArea } from '#regras/raros/raros';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { t } from '#textos/textos';

export interface ItemDaConquista {
  codigo: CodigoDaConquista;
  done: boolean;
  /** Quanto já se andou, de 0 a 1. */
  parte: number;
}

export type AbaDoProgresso = 'areas' | 'rares' | 'achievements';
const ABAS: readonly AbaDoProgresso[] = ['areas', 'rares', 'achievements'];

const CONFERIR =
  '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="#17479E"/><path d="m9.5 17.5 5 5 10-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const imagem = (pai: HTMLElement, origem: string): void => {
  const elemento = criarElemento(pai, '', 'img') as HTMLImageElement;
  elemento.src = origem;
  elemento.alt = '';
};

const barra = (pai: HTMLElement, porcentagem: number): void => {
  criarElemento(criarElemento(pai, 'barra'), '', 'i').style.width = `${porcentagem}%`;
};

const achado = (estado: EstadoDoJogo, raros: readonly string[]): number =>
  raros.filter((id) => (estado.rarosAchados as readonly string[]).includes(id)).length;

function desenharAreas(corpo: HTMLElement, estado: EstadoDoJogo): void {
  const grade = criarElemento(corpo, 'progresso-areas');
  for (const [indice, { id }] of dadosDe(estado).areas.entries()) {
    const porcentagem = pegarAreaEmPorcentagem(estado, indice);
    const cartao = criarElemento(
      grade,
      porcentagem > 0 ? 'progresso-area' : 'progresso-area apagado',
    );
    imagem(cartao, `/icons/3d/areas/${id}.webp`);
    const coluna = criarElemento(cartao, 'progresso-area-texto');
    const cabeca = criarElemento(coluna, 'progresso-area-nome');
    criarElemento(cabeca, '', 'span').textContent = nomeDaArea(
      estado.versaoDoMapa,
      estado.regiao,
      indice,
    );
    criarElemento(cabeca, '', 'span').textContent = t('hud.percent', { porcentagem });
    barra(coluna, porcentagem);
    const raros = pegarRarosDaArea(indice);
    criarElemento(coluna, 'progresso-area-raros').textContent = t('progress.areaRares', {
      achado: achado(estado, raros),
      total: raros.length,
    });
  }
}

function desenharRaros(corpo: HTMLElement, estado: EstadoDoJogo): void {
  const grade = criarElemento(corpo, 'progresso-raros');
  for (const { id } of RAROS) {
    const tem = estado.rarosAchados.includes(id);
    const cartao = criarElemento(grade, tem ? 'progresso-raro' : 'progresso-raro apagado');
    imagem(cartao, `/icons/3d/${tem ? 'rares' : 'rares-locked'}/${id}.webp`);
    criarElemento(cartao, '', 'span').textContent = tem ? t(`rare.${id}`) : t('progress.missing');
  }
  criarElemento(corpo, 'progresso-nota', 'p').textContent = t('progress.rareHelp');
}

function desenharConquistas(corpo: HTMLElement, itens: readonly ItemDaConquista[]): void {
  const grade = criarElemento(corpo, 'progresso-conquistas');
  for (const { codigo, done: pronto, parte } of itens) {
    const linha = criarElemento(
      grade,
      pronto ? 'progresso-conquista' : 'progresso-conquista apagado',
    );
    criarElemento(linha, 'progresso-conquista-nome').textContent = t(`achievement.${codigo}`);
    if (pronto) linha.insertAdjacentHTML('beforeend', CONFERIR);
    else barra(criarElemento(linha, 'progresso-conquista-barra'), Math.floor(parte * 100));
  }
}

/** O painel azul da restante, com os números da partida. */
function desenharResumo(lado: HTMLElement, estado: EstadoDoJogo): void {
  lado.replaceChildren();
  const porcentagem = Math.floor(pegarLimpoEmPorcentagem(estado));
  criarElemento(lado, 'progresso-rotulo').textContent = t('progress.clean');
  criarElemento(lado, 'progresso-porcentagem').textContent = t('hud.percent', { porcentagem });
  barra(lado, porcentagem);
  const sujeira = criarElemento(lado, 'progresso-sujeira');
  criarElemento(sujeira, '', 'span').textContent = t('hud.dirtLeft');
  criarElemento(sujeira, '', 'b').textContent = formatarQuantidade(pegarSujeiraRestante(estado));
  const lista = criarElemento(lado, 'progresso-numeros', 'dl');
  const limpo = estado.areas.filter((area) => area.done).length;
  const linhas = [
    ['progress.time', formatarTempo(estado.segundosJogados)],
    ['progress.pieces', formatarQuantidade(pegarPecasDoTotal() - pegarPecasDaPartida(estado))],
    ['progress.areas', t('find.count', { done: limpo, total: dadosDe(estado).areas.length })],
    ['progress.rares', t('find.count', { done: estado.rarosAchados.length, total: RAROS.length })],
    [
      'progress.repairs',
      t('find.count', {
        done: estado.reabertura.consertado.filter(Boolean).length,
        total: dadosDe(estado).consertos.length,
      }),
    ],
    [
      'progress.shops',
      t('find.count', {
        done: estado.reabertura.shopOpen.filter(Boolean).length,
        total: dadosDe(estado).lojas.length,
      }),
    ],
  ] as const;
  for (const [rotulo, valor] of linhas) {
    criarElemento(lista, '', 'dt').textContent = t(rotulo);
    criarElemento(lista, '', 'dd').textContent = valor;
  }
}

function criarAbas(tela: HTMLElement, aoEscolher: (aba: AbaDoProgresso) => void) {
  const linha = criarElemento(tela, 'progresso-abas');
  return ABAS.map((aba) => {
    const botao = criarElemento(linha, 'aba', 'button') as HTMLButtonElement;
    botao.type = 'button';
    botao.addEventListener('click', () => aoEscolher(aba));
    return { aba, button: botao };
  });
}

/** O título de um lado e o Voltar do outro. */
function criarCabecalho(tela: HTMLElement, aoFechar: () => void): HTMLButtonElement {
  criarElemento(tela, 'titulo tela-titulo', 'h1').textContent = t('menu.progress');
  const fundo = criarElemento(tela, 'placa fixa centro tela-voltar', 'button') as HTMLButtonElement;
  fundo.type = 'button';
  criarElemento(fundo, '', 'span').textContent = t('screen.back');
  fundo.addEventListener('click', aoFechar);
  return fundo;
}

export function criarProgresso(pai: HTMLElement, aoFechar: () => void) {
  const tela = criarElemento(pai, 'tela tela-de-progresso');
  tela.hidden = true;
  const fundo = criarCabecalho(tela, aoFechar);
  const lado = criarElemento(tela, 'progresso-lado');
  let mostrado: { estado: EstadoDoJogo; items: readonly ItemDaConquista[] } | null = null;
  const abas = criarAbas(tela, (aba) => escolher(aba));
  const corpo = criarElemento(tela, 'quadro com-abas progresso-corpo');

  const escolher = (aba: AbaDoProgresso): void => {
    if (!mostrado) return;
    const { estado, items: itens } = mostrado;
    corpo.replaceChildren();
    if (aba === 'areas') desenharAreas(corpo, estado);
    if (aba === 'rares') desenharRaros(corpo, estado);
    if (aba === 'achievements') desenharConquistas(corpo, itens);
    for (const item of abas) item.button.setAttribute('aria-selected', String(item.aba === aba));
    const pronto = itens.filter((item) => item.done).length;
    const rotulos: Record<AbaDoProgresso, string> = {
      areas: t('progress.tabAreas'),
      rares: t('progress.tabRares', { done: estado.rarosAchados.length, total: RAROS.length }),
      achievements: t('progress.tabAchievements', { done: pronto, total: itens.length }),
    };
    for (const item of abas) item.button.textContent = rotulos[item.aba];
  };

  return {
    pick: escolher,
    mostrar(estado: EstadoDoJogo, itens: readonly ItemDaConquista[], aba: AbaDoProgresso): void {
      mostrado = { estado, items: itens };
      desenharResumo(lado, estado);
      escolher(aba);
      tela.hidden = false;
      fundo.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
