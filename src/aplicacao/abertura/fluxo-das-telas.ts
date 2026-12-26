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
  window.addEventListener('keydown', (evento) => {
    if (evento.code === 'KeyM' && !evento.repeat) {
      // M abre o mapa da cidade jogando e fecha com a mesma tecla.
      if (telas.atual() === 'playing') telas.ir('map');
      else if (telas.atual() === 'map') telas.fundo();
      return;
    }
    if (evento.code !== 'Escape' || evento.repeat) return;
    // Jogando, o Esc pausa; nas telas, volta um passo.
    if (telas.atual() === 'playing') telas.ir('paused');
    else telas.fundo();
  });
  escutarSetasDoMenu(dependencias.ui);
  comecarControleDoMenu(dependencias.ui, telas);
  if (import.meta.env.DEV) escutarAbasDoDesenvolvimento(desenhos);
  aplicar('title', 'title');
  return { telas };
}
