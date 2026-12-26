// O que acontece a cada quadro desenhado: 3D, câmera, som e painel.

import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Abertura, criarAbertura } from '#aplicacao/abertura/voo-do-comeco';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import type { comecarLojaRapida } from '#aplicacao/ligacoes/compra-rapida';
import type { VigiaDaQualidade } from '#aplicacao/ligacoes/qualidade';
import type { criarSonsDoQuadro } from '#aplicacao/ligacoes/som';
import type { Guardado } from '#aplicacao/partida/armazenamento';
import { type criarCameraDoJogador, mostrarPlacar } from '#aplicacao/partida/camera-da-sessao';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import { aplicarCameraDaAbertura, aplicarCameraDoMenu } from '#desenho/jogador/camera';
import type { criarPainel, Painel } from '#interface/painel/painel';
import type { Plataforma } from '#plataforma/plataforma';

export interface OpcoesDaSessao {
  raiz: HTMLElement;
  canvas: HTMLElement;
  desenho: DesenhoDaCena;
  /** Câmera parada de conferência, só em desenvolvimento. */
  desenhoFixo: boolean;
  /** `?water=1.5`, só em desenvolvimento. */
  water: number | undefined;
  /** Pula o menu, só em desenvolvimento. */
  pularMenu: boolean;
  /** O palco de provas (`?palco`) anda o relógio à mão, só em desenvolvimento. */
  relogioManual: boolean;
  aoQuadro(quadroEmSegundos: number): void;
  qualidadeDaVigia: VigiaDaQualidade;
  plataforma: Plataforma;
  guardado: Guardado;
}

/** Câmera de conferência (só em desenvolvimento): sem névoa e sem nada na mão. */
function limparParaConferencia(desenho: DesenhoDaCena): void {
  // O clima reescreve a névoa e os materiais contam com ela: afastar a cada quadro, e não tirar.
  Object.assign(desenho.cena.fog ?? {}, { near: 1e4, far: 2e4 });
  desenho.definirFerramentaVisivel(false);
}

/** O voo do começo: câmera, contador subindo e a mão escondida até pousar. */
function mostrarAbertura(
  abertura: Abertura,
  desenho: DesenhoDaCena,
  painel: Painel,
  telas: Telas,
  quadroEmSegundos: number,
): void {
  if (telas.atual() !== 'playing') return;
  const era = abertura.ativo();
  abertura.atualizar(quadroEmSegundos);
  if (abertura.ativo()) aplicarCameraDaAbertura(desenho.camera, abertura.segundos());
  if (era) desenho.definirFerramentaVisivel(!abertura.ativo());
  painel.definirSubida(abertura.subida());
}

interface PecasDoQuadro {
  jogo: Jogo;
  desenho: DesenhoDaCena;
  painel: ReturnType<typeof criarPainel>;
  abertura: ReturnType<typeof criarAbertura>;
  telas: Telas;
  sons: ReturnType<typeof criarSonsDoQuadro>;
  seguirJogador: ReturnType<typeof criarCameraDoJogador>;
  lojaRapida: ReturnType<typeof comecarLojaRapida>;
}

/** Um quadro na tela: o 3D, a câmera, o som e o painel, nesta ordem. */
export function criarQuadro(opcoes: OpcoesDaSessao, pecas: PecasDoQuadro) {
  const { jogo, desenho, painel, abertura, telas, sons, seguirJogador, lojaRapida } = pecas;
  let desenhado = false;
  return (alpha: number, quadroEmSegundos: number): void => {
    const segurado = telas.atual() === 'playing' && jogo.entrada.pull;
    desenho.definirPuxando(segurado);
    sons(segurado, telas.atual(), telas.sobreMenu());
    // Com o menu cobrindo a tela, o 3D para de desenhar (fica o último quadro).
    const coberto = desenhado && telas.sobreMenu();
    if (!coberto) desenho.atualizar(jogo.estado, quadroEmSegundos, opcoes.water);
    if (!opcoes.desenhoFixo) {
      if (telas.sobreMenu()) aplicarCameraDoMenu(desenho.camera, performance.now() / 1000);
      else seguirJogador(alpha, quadroEmSegundos);
      desenho.tremer(quadroEmSegundos);
    } else limparParaConferencia(desenho);
    mostrarPlacar(desenho, jogo);
    mostrarAbertura(abertura, desenho, painel, telas, quadroEmSegundos);
    if (!coberto) desenho.desenhar();
    desenhado = true;
    painel.atualizar(jogo.estado);
    lojaRapida.quadro();
    opcoes.aoQuadro(quadroEmSegundos);
    if (opcoes.qualidadeDaVigia(quadroEmSegundos, telas.atual() === 'paused')) painel.avisarLento();
  };
}
