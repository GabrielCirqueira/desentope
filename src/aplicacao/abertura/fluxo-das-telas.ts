// Cria as telas, mostra a certa e diz o que cada botão faz.

import { criarAvisoDoSalvamento } from '#aplicacao/abertura/avisos-do-salvamento';
import { criarTelas, type Tela, type Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import {
  comecarJogoNovo,
  criarDesenhos,
  type DependenciasDoFluxo,
} from '#aplicacao/abertura/criar-telas';
import {
  escutarAbasDoDesenvolvimento,
  mostrarTela,
  SOBRE_MENU,
} from '#aplicacao/abertura/mostrar-telas';
import { comecarControleDoMenu } from '#aplicacao/ligacoes/controle-nos-menus';
import { pegarEstiloDeLuz } from '#configuracao/ambiente/estilos-de-luz';
import { BRILHO_REDUZIDO, GRANDE_DO_UI_EM_PORCENTAGEM } from '#configuracao/partida/opcoes';
import { definirCampoDeVisao } from '#desenho/jogador/camera';
import { escutarSetasDoMenu } from '#interface/telas/comum/andar-sem-mouse';

export interface Fluxo {
  readonly telas: Telas;
}

/** O que cada tecla faz com as telas. Um aperto vale uma ação só. */
function escutarTeclasDasTelas(telas: Telas): void {
  const teclas: Record<string, (evento: KeyboardEvent) => void> = {
    // M abre o mapa da cidade jogando e fecha com a mesma tecla.
    KeyM() {
      if (telas.atual() === 'playing') telas.ir('map');
      else if (telas.atual() === 'map') telas.fundo();
    },
    // J abre e fecha o caderno de missões.
    KeyJ() {
      if (telas.atual() === 'playing') telas.ir('missions');
      else if (telas.atual() === 'missions') telas.fundo();
    },
    // O E que abriu a barraca também a fecha, e não vale de novo como ação do jogo.
    KeyE(evento) {
      if (telas.atual() !== 'shop') return;
      evento.stopImmediatePropagation();
      telas.fundo();
    },
    // Jogando, o Esc pausa; nas telas, volta um passo.
    Escape() {
      if (telas.atual() === 'playing') telas.ir('paused');
      else telas.fundo();
    },
  };
  window.addEventListener('keydown', (evento) => {
    if (!evento.repeat) teclas[evento.code]?.(evento);
  });
}

/** Liga a máquina de telas ao que aparece, à pausa e ao mouse. */
export function criarFluxo(dependencias: DependenciasDoFluxo): Fluxo {
  const telas: Telas = criarTelas((tela, from) => aplicar(tela, from));
  const desenhos = criarDesenhos(dependencias, telas);
  const avisarSalvamento = criarAvisoDoSalvamento(dependencias, () =>
    comecarJogoNovo(dependencias, telas),
  );

  const aplicar = (tela: Tela, from: Tela): void => {
    for (const desenho of Object.values(desenhos)) desenho.esconder();
    mostrarTela(tela, desenhos, dependencias, from);
    if (tela === 'menu') avisarSalvamento();
    if (SOBRE_MENU.includes(tela) && telas.sobreMenu()) desenhos.menu.manterFundo();
    const tocando = tela === 'playing';
    dependencias.pausa.set('menu', !tocando);
    dependencias.controles().definirMenuAberto(!tocando);
    dependencias.desenho.definirFerramentaVisivel(!telas.sobreMenu());
    dependencias.painel.definirVisivel(tocando);
    // A câmera do menu mexe no campo de visão escolhido: repõe ao sair.
    definirCampoDeVisao(dependencias.desenho.camera, dependencias.opcoes.get().fovDegrees);
  };

  dependencias.opcoes.escutar((opcoes) => {
    desenhos.opcoes.atualizar(opcoes);
    definirCampoDeVisao(dependencias.desenho.camera, opcoes.fovDegrees);
    dependencias.desenho.definirEscalaDoTremor(opcoes.shakePercent / 50);
    dependencias.desenho.definirEscalaDoBrilho(opcoes.reduceGlow ? BRILHO_REDUZIDO : 1);
    dependencias.desenho.definirEstiloDeLuz(pegarEstiloDeLuz(opcoes.lighting));
    dependencias.definirDicasLigadas(opcoes.showHints);
    document.documentElement.dataset.missoes = opcoes.missionCard;
    document.documentElement.toggleAttribute('data-quadros', opcoes.showFrames);
    document.documentElement.toggleAttribute(
      'data-big',
      opcoes.uiScalePercent > GRANDE_DO_UI_EM_PORCENTAGEM,
    );
    // Na raiz: é lá que `--tamanho-jogo` é calculado.
    document.documentElement.style.setProperty('--escala', String(opcoes.uiScalePercent / 100));
    dependencias.audio.definirVolumes({
      geral: opcoes.masterVolume / 100,
      musica: opcoes.musicVolume / 100,
      efeitos: opcoes.effectsVolume / 100,
      ambiente: opcoes.ambienceVolume / 100,
    });
  });
  dependencias.jogo.canal.escutar((evento) => {
    const comprado = evento.type === 'melhoriaComprada' || evento.type === 'ferramentaComprada';
    if (comprado) desenhos.shop.atualizar(dependencias.jogo.estado);
  });
  escutarTeclasDasTelas(telas);
  escutarSetasDoMenu(dependencias.ui);
  comecarControleDoMenu(dependencias.ui, telas);
  if (import.meta.env.DEV) escutarAbasDoDesenvolvimento(desenhos);
  aplicar('title', 'title');
  return { telas };
}
