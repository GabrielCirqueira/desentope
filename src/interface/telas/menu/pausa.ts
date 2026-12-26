// A pausa: placas à esquerda e o cartão da praça à direita (art/design/telas/Pausa.html).
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { ICONE_DA_PARTIDA } from '#interface/telas/menu/menu';
import { areaNoPonto, pegarAreaEmPorcentagem } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface TratadoresDaPausa {
  aoRetomar(): void;
  aoProgresso(): void;
  aoAjuda(): void;
  aoOpcoes(): void;
  /** Salva, espera gravar e vai ao menu. */
  aoMenu(): void;
}

function criarPlaca(pai: HTMLElement, estilo: string, rotulo: ChaveDoTexto, aoClique: () => void) {
  const botao = criarElemento(pai, `placa ${estilo}`, 'button') as HTMLButtonElement;
  botao.type = 'button';
  criarElemento(botao, '', 'span').textContent = t(rotulo);
  criarElemento(botao, 'lama', 'span').append(document.createElement('img'));
  botao.addEventListener('click', aoClique);
}

function criarNav(tela: HTMLElement, tratadores: TratadoresDaPausa): HTMLButtonElement {
  const nav = criarElemento(tela, 'menu-nav pause-nav', 'nav');
  const retomar = criarElemento(nav, 'placa amarela grande', 'button') as HTMLButtonElement;
  retomar.type = 'button';
  const texto = criarElemento(retomar, '', 'span');
  criarElemento(texto, '', 'span').textContent = t('menu.continue');
  criarElemento(texto, '', 'small').textContent = t('pause.back');
  retomar.insertAdjacentHTML('beforeend', ICONE_DA_PARTIDA);
  retomar.addEventListener('click', tratadores.aoRetomar);
  criarPlaca(nav, 'menu-progress', 'menu.progress', tratadores.aoProgresso);
  criarPlaca(nav, 'menu-help', 'menu.help', tratadores.aoAjuda);
  criarPlaca(nav, 'menu-options', 'menu.options', tratadores.aoOpcoes);
  criarPlaca(nav, 'menu-quit', 'pause.quit', tratadores.aoMenu);
  return retomar;
}

const barra = (pai: HTMLElement, porcentagem: number): void => {
  criarElemento(criarElemento(pai, 'barra'), '', 'i').style.width = `${porcentagem}%`;
};

function desenharCartao(cartao: HTMLElement, estado: EstadoDoJogo): void {
  cartao.replaceChildren();
  const limpo = Math.floor(pegarLimpoEmPorcentagem(estado));
  const cabeca = criarElemento(cartao, 'pause-head');
  criarElemento(cabeca, 'pause-percent', 'span').textContent = t('hud.percent', {
    porcentagem: limpo,
  });
  criarElemento(cabeca, '', 'span').textContent = t('pause.clean');
  barra(cartao, limpo);
  const area = areaNoPonto(dadosDe(estado), estado.jogador.x, estado.jogador.z);
  const regras = dadosDe(estado).areas[area];
  if (regras) {
    const linha = criarElemento(cartao, 'pause-area');
    const icone = criarElemento(linha, '', 'img') as HTMLImageElement;
    icone.src = `/icons/3d/areas/${regras.id}.webp`;
    icone.alt = '';
    const coluna = criarElemento(linha, 'pause-area-text');
    const nome = criarElemento(coluna, 'pause-area-name');
    const porcentagem = pegarAreaEmPorcentagem(estado, area);
    criarElemento(nome, '', 'span').textContent = t(`layer.${regras.id as IdDoMaterial}`);
    criarElemento(nome, '', 'span').textContent = t('hud.percent', { porcentagem });
    barra(coluna, porcentagem);
  }
  criarElemento(cartao, 'pause-numbers').textContent = t('pause.info', {
    minutos: Math.floor(estado.segundosJogados / 60),
    raros: estado.rarosAchados.length,
  });
}

export function criarTelaDaPausa(pai: HTMLElement, tratadores: TratadoresDaPausa) {
  const tela = criarElemento(pai, 'screen pause-screen');
  tela.hidden = true;
  criarElemento(tela, 'menu-pole pause-pole');
  criarElemento(tela, 'titulo pause-title', 'h1').textContent = t('pause.title');
  const retomar = criarNav(tela, tratadores);
  const cartao = criarElemento(tela, 'quadro pause-card');
  return {
    mostrar(estado: EstadoDoJogo): void {
      desenharCartao(cartao, estado);
      tela.hidden = false;
      retomar.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
