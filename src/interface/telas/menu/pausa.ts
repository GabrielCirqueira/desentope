// A pausa: placas à esquerda e o cartão da região à direita (art/design/telas/Pausa.html).
import { MISSOES } from '#configuracao/missoes/capitulos';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import { ICONE_DA_PARTIDA } from '#interface/telas/menu/menu';
import { areaNoPonto, pegarAreaEmPorcentagem } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface TratadoresDaPausa {
  aoRetomar(): void;
  aoMissoes(): void;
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

function criarNav(tela: HTMLElement, tratadores: TratadoresDaPausa) {
  const nav = criarElemento(tela, 'menu-botoes pausa-botoes', 'nav');
  const retomar = criarElemento(nav, 'placa amarela grande', 'button') as HTMLButtonElement;
  retomar.type = 'button';
  const texto = criarElemento(retomar, '', 'span');
  criarElemento(texto, '', 'span').textContent = t('menu.continue');
  const volta = criarElemento(texto, '', 'small');
  retomar.insertAdjacentHTML('beforeend', ICONE_DA_PARTIDA);
  retomar.addEventListener('click', tratadores.aoRetomar);
  criarPlaca(nav, 'menu-missoes', 'mission.title', tratadores.aoMissoes);
  criarPlaca(nav, 'menu-progresso', 'menu.progress', tratadores.aoProgresso);
  criarPlaca(nav, 'menu-ajuda', 'menu.help', tratadores.aoAjuda);
  criarPlaca(nav, 'menu-opcoes', 'menu.options', tratadores.aoOpcoes);
  criarPlaca(nav, 'menu-sair', 'pause.quit', tratadores.aoMenu);
  return { retomar, volta };
}

const barra = (pai: HTMLElement, porcentagem: number): void => {
  criarElemento(criarElemento(pai, 'barra'), '', 'i').style.width = `${porcentagem}%`;
};

/** O capítulo mais perto de acabar, se já falta pouco para limpar a área dele. */
function textoDoQuase(estado: EstadoDoJogo): string {
  let menor: number = MISSOES.faltaPoucoEmPorcentagem + 1;
  let nome = '';
  for (const { regiao, passos, indice, tipo } of estado.missoes.lista) {
    const falta = passos.find(({ tipo }) => tipo === 'clean')?.falta ?? 0;
    if (tipo !== 'chapter' || regiao !== estado.regiao || falta <= 0 || falta >= menor) continue;
    menor = falta;
    nome = nomeDaArea(estado.versaoDoMapa, regiao, indice);
  }
  return nome ? t('mission.almost', { falta: menor, nome }) : '';
}

function desenharCartao(cartao: HTMLElement, estado: EstadoDoJogo): void {
  cartao.replaceChildren();
  const limpo = Math.floor(pegarLimpoEmPorcentagem(estado));
  const cabeca = criarElemento(cartao, 'pausa-topo');
  criarElemento(cabeca, 'pausa-porcentagem', 'span').textContent = t('hud.percent', {
    porcentagem: limpo,
  });
  criarElemento(cabeca, '', 'span').textContent = t(`pause.clean.${estado.regiao}`);
  barra(cartao, limpo);
  const area = areaNoPonto(dadosDe(estado), estado.jogador.x, estado.jogador.z);
  const regras = dadosDe(estado).areas[area];
  if (regras) {
    const linha = criarElemento(cartao, 'pausa-area');
    const icone = criarElemento(linha, '', 'img') as HTMLImageElement;
    icone.src = `/icons/3d/areas/${regras.id}.webp`;
    icone.alt = '';
    const coluna = criarElemento(linha, 'pausa-area-texto');
    const nome = criarElemento(coluna, 'pausa-area-nome');
    const porcentagem = pegarAreaEmPorcentagem(estado, area);
    criarElemento(nome, '', 'span').textContent = nomeDaArea(
      estado.versaoDoMapa,
      estado.regiao,
      area,
    );
    criarElemento(nome, '', 'span').textContent = t('hud.percent', { porcentagem });
    barra(coluna, porcentagem);
  }
  const quase = textoDoQuase(estado);
  if (quase) criarElemento(cartao, 'pausa-quase').textContent = quase;
  criarElemento(cartao, 'pausa-numeros').textContent = t('pause.info', {
    minutos: Math.floor(estado.segundosJogados / 60),
    raros: estado.rarosAchados.length,
  });
}

export function criarTelaDaPausa(pai: HTMLElement, tratadores: TratadoresDaPausa) {
  const tela = criarElemento(pai, 'tela tela-de-pausa');
  tela.hidden = true;
  criarElemento(tela, 'menu-poste pausa-poste');
  criarElemento(tela, 'titulo pausa-titulo', 'h1').textContent = t('pause.title');
  const { retomar, volta } = criarNav(tela, tratadores);
  const cartao = criarElemento(tela, 'quadro pausa-cartao');
  return {
    mostrar(estado: EstadoDoJogo): void {
      desenharCartao(cartao, estado);
      volta.textContent = t(`pause.back.${estado.regiao}`);
      tela.hidden = false;
      retomar.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
